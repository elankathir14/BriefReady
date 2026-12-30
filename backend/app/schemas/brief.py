from app.schemas.common import CamelModel


class ProjectBrief(CamelModel):
    title: str
    summary: str
    confirmed_scope: list[str]
    items_needing_clarification: list[str]
    budget: str
    timeline: str
    page_count: str
    content_responsibilities: str
    acceptance_criteria: str
    additional_notes: str = ""
