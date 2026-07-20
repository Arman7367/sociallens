from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from io import BytesIO
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.units import cm

from app.utils.jwt_handler import get_current_user
from app.db.database import analytics_col

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/export/pdf")
async def export_pdf(current_user=Depends(get_current_user)):
    """Generate a PDF analytics report for all connected platforms."""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=2*cm, bottomMargin=2*cm)
    styles = getSampleStyleSheet()
    story = []

    title_style = ParagraphStyle("title", parent=styles["Title"], fontSize=22, spaceAfter=6)
    h2_style = ParagraphStyle("h2", parent=styles["Heading2"], fontSize=14, spaceAfter=4, textColor=colors.HexColor("#5B4EE8"))
    body_style = styles["BodyText"]

    story.append(Paragraph("SocialLens Analytics Report", title_style))
    story.append(Paragraph(f"Generated: {datetime.utcnow().strftime('%B %d, %Y')}", body_style))
    story.append(Spacer(1, 0.5*cm))

    async for doc_data in analytics_col().find({"user_id": current_user["_id"]}):
        data = doc_data["data"]
        platform = data.get("platform", "").upper()
        kpis = data.get("kpis", {})

        story.append(Paragraph(f"{platform} Performance", h2_style))

        table_data = [
            ["Metric", "Value"],
            ["Followers / Subscribers", f"{kpis.get('followers', 0):,}"],
            ["Reach (30 days)", f"{kpis.get('reach_30d', 0):,}"],
            ["Impressions (30 days)", f"{kpis.get('impressions_30d', 0):,}"],
            ["Engagement Rate", f"{kpis.get('engagement_rate', 0):.2f}%"],
            ["Total Posts / Videos", f"{kpis.get('total_posts', 0):,}"],
        ]

        t = Table(table_data, colWidths=[9*cm, 7*cm])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#5B4EE8")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTSIZE", (0, 0), (-1, 0), 11),
            ("FONTSIZE", (0, 1), (-1, -1), 10),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F5F4FE")]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#DDDDDD")),
            ("PADDING", (0, 0), (-1, -1), 8),
        ]))
        story.append(t)
        story.append(Spacer(1, 0.5*cm))

    doc.build(story)
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=sociallens-report-{datetime.utcnow().strftime('%Y%m%d')}.pdf"},
    )
