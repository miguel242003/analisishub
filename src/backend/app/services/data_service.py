import io
import pandas as pd
from fastapi import HTTPException

from app.models.dataset import ColumnInfo, DatasetSummary

ALLOWED_EXTENSIONS = {".csv", ".xlsx", ".xls"}
MAX_ROWS_FOR_SAMPLE = 5
MAX_SAMPLE_VALUES = 5


def parse_dataset(file_bytes: bytes, filename: str) -> DatasetSummary:
    ext = _get_extension(filename)
    df = _read_file(file_bytes, ext)
    return _build_summary(df, filename)


def read_dataframe(file_bytes: bytes, filename: str):
    """Return raw DataFrame for session storage."""
    ext = _get_extension(filename)
    return _read_file(file_bytes, ext)


def _get_extension(filename: str) -> str:
    lower = filename.lower()
    for ext in ALLOWED_EXTENSIONS:
        if lower.endswith(ext):
            return ext
    raise HTTPException(
        status_code=400,
        detail=f"Formato no soportado. Usa: {', '.join(ALLOWED_EXTENSIONS)}",
    )


def _read_file(file_bytes: bytes, ext: str) -> pd.DataFrame:
    try:
        buffer = io.BytesIO(file_bytes)
        if ext == ".csv":
            sample = file_bytes[:4096].decode("utf-8", errors="ignore")
            sep = ";" if sample.count(";") > sample.count(",") else ","
            return pd.read_csv(io.BytesIO(file_bytes), sep=sep)
        else:
            # Detect actual format by magic bytes (PK = xlsx zip, 0xD0CF = xls binary)
            magic = file_bytes[:4]
            if magic[:2] == b'PK':
                return pd.read_excel(buffer, engine="openpyxl")
            elif magic[:2] == b'\xd0\xcf':
                return pd.read_excel(buffer, engine="xlrd")
            else:
                # File has Excel extension but is likely CSV
                sample = file_bytes[:4096].decode("utf-8", errors="ignore")
                sep = ";" if sample.count(";") > sample.count(",") else ","
                return pd.read_csv(io.BytesIO(file_bytes), sep=sep)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Error al leer el archivo: {str(e)}")


def _build_summary(df: pd.DataFrame, filename: str) -> DatasetSummary:
    total_rows = len(df)

    column_info = []
    for col in df.columns:
        series = df[col]
        null_count = int(series.isna().sum())
        sample_raw = series.dropna().head(MAX_SAMPLE_VALUES).tolist()
        # Serializar valores para JSON (convertir tipos numpy)
        sample_values = [_safe_serialize(v) for v in sample_raw]

        column_info.append(
            ColumnInfo(
                name=str(col),
                dtype=str(series.dtype),
                null_count=null_count,
                null_percentage=round(null_count / total_rows * 100, 2) if total_rows > 0 else 0.0,
                unique_count=int(series.nunique()),
                sample_values=sample_values,
            )
        )

    # Primeras filas como lista de dicts serializables
    sample_rows = df.head(MAX_ROWS_FOR_SAMPLE).fillna("").astype(str).to_dict(orient="records")

    return DatasetSummary(
        filename=filename,
        rows=total_rows,
        columns=len(df.columns),
        column_info=column_info,
        sample_rows=sample_rows,
    )


def _safe_serialize(value):
    """Convierte tipos numpy/pandas a tipos Python nativos para JSON."""
    if hasattr(value, "item"):
        return value.item()
    return value
