from contextlib import closing

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import get_connection

app = FastAPI(title="Smart Factory API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class NoticeCreate(BaseModel):
    title: str
    author_name: str
    category: str
    notice_status: str
    content: str


class FactoryUpdate(BaseModel):
    status: str
    production_rate: float
    production_target: int
    current_output: int
    manager_name: str
    line_count: int


@app.get("/factories")
def get_factories():
    query = """
        SELECT
            id,
            name,
            location,
            status,
            production_rate,
            production_target,
            current_output,
            updated_at
        FROM factories
        ORDER BY id
    """
    with closing(get_connection()) as connection:
        with connection.cursor() as cursor:
            cursor.execute(query)
            return cursor.fetchall()


@app.get("/factory/{factory_id}")
def get_factory(factory_id: int):
    query = """
        SELECT
            id,
            name,
            location,
            status,
            production_rate,
            production_target,
            current_output,
            manager_name,
            line_count,
            updated_at
        FROM factories
        WHERE id = %s
    """
    with closing(get_connection()) as connection:
        with connection.cursor() as cursor:
            cursor.execute(query, (factory_id,))
            factory = cursor.fetchone()

    if not factory:
        raise HTTPException(status_code=404, detail="Factory not found")

    return factory


@app.put("/factory/{factory_id}")
def update_factory(factory_id: int, payload: FactoryUpdate):
    if payload.status not in {"RUNNING", "STOPPED", "MAINTENANCE"}:
        raise HTTPException(status_code=400, detail="Invalid factory status")

    query = """
        UPDATE factories
        SET
            status = %s,
            production_rate = %s,
            production_target = %s,
            current_output = %s,
            manager_name = %s,
            line_count = %s,
            updated_at = NOW()
        WHERE id = %s
    """
    with closing(get_connection()) as connection:
        with connection.cursor() as cursor:
            affected_rows = cursor.execute(
                query,
                (
                    payload.status,
                    payload.production_rate,
                    payload.production_target,
                    payload.current_output,
                    payload.manager_name.strip(),
                    payload.line_count,
                    factory_id,
                ),
            )

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Factory not found")

    return {"message": "Factory updated"}


@app.get("/dashboard")
def get_dashboard():
    summary_query = """
        SELECT
            ROUND(AVG(production_rate), 1) AS average_production_rate,
            SUM(CASE WHEN status = 'RUNNING' THEN 1 ELSE 0 END) AS running_count,
            COUNT(*) AS total_count
        FROM factories
    """
    status_query = """
        SELECT
            status,
            COUNT(*) AS count
        FROM factories
        GROUP BY status
        ORDER BY status
    """
    urgent_notice_query = """
        SELECT
            id,
            title,
            author_name,
            category,
            notice_status,
            created_at
        FROM notices
        WHERE notice_status = 'URGENT'
        ORDER BY created_at DESC, id DESC
        LIMIT 3
    """

    with closing(get_connection()) as connection:
        with connection.cursor() as cursor:
            cursor.execute(summary_query)
            summary = cursor.fetchone()

            cursor.execute(status_query)
            status_counts = cursor.fetchall()

            cursor.execute(urgent_notice_query)
            urgent_notices = cursor.fetchall()

    return {
        "average_production_rate": summary["average_production_rate"] or 0,
        "running_count": summary["running_count"] or 0,
        "total_count": summary["total_count"] or 0,
        "status_counts": status_counts,
        "urgent_notices": urgent_notices,
    }


@app.get("/notices")
def get_notices():
    query = """
        SELECT
            id,
            title,
            author_name,
            category,
            notice_status,
            created_at
        FROM notices
        ORDER BY
            CASE notice_status
                WHEN 'URGENT' THEN 0
                ELSE 1
            END,
            created_at DESC,
            id DESC
    """
    with closing(get_connection()) as connection:
        with connection.cursor() as cursor:
            cursor.execute(query)
            return cursor.fetchall()


@app.get("/notice/{notice_id}")
def get_notice(notice_id: int):
    query = """
        SELECT
            id,
            title,
            author_name,
            category,
            notice_status,
            content,
            created_at
        FROM notices
        WHERE id = %s
    """
    with closing(get_connection()) as connection:
        with connection.cursor() as cursor:
            cursor.execute(query, (notice_id,))
            notice = cursor.fetchone()

    if not notice:
        raise HTTPException(status_code=404, detail="Notice not found")

    return notice


@app.post("/notices")
def create_notice(payload: NoticeCreate):
    if payload.notice_status not in {"NOTICE", "URGENT"}:
        raise HTTPException(status_code=400, detail="Invalid notice status")

    query = """
        INSERT INTO notices (
            title,
            author_name,
            category,
            notice_status,
            content
        )
        VALUES (%s, %s, %s, %s, %s)
    """
    with closing(get_connection()) as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                query,
                (
                    payload.title.strip(),
                    payload.author_name.strip(),
                    payload.category.strip(),
                    payload.notice_status,
                    payload.content.strip(),
                ),
            )
            notice_id = cursor.lastrowid

    return {"id": notice_id, "message": "Notice created"}
