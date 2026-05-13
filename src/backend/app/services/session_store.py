import uuid
from collections import OrderedDict
import pandas as pd

_MAX_SESSIONS = 20

_store: OrderedDict[str, pd.DataFrame] = OrderedDict()


def save_session(df: pd.DataFrame) -> str:
    session_id = str(uuid.uuid4())
    _store[session_id] = df
    if len(_store) > _MAX_SESSIONS:
        _store.popitem(last=False)
    return session_id


def get_session(session_id: str) -> pd.DataFrame | None:
    return _store.get(session_id)


def update_session(session_id: str, df: pd.DataFrame) -> str:
    """Replace existing session with a new DataFrame, returns a new session_id."""
    if session_id in _store:
        del _store[session_id]
    return save_session(df)
