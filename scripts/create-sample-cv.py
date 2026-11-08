from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4

output = Path(__file__).resolve().parents[1] / 'public/assets/cv/sample-cv.pdf'
output.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(output), pagesize=A4, invariant=1)
c.setTitle('ClubFlow - fictional sample CV')
c.setAuthor('ClubFlow PA2 demonstration')
width, height = A4
c.setFillColor(HexColor('#183c35'))
c.rect(0, height-220, width, 220, fill=1, stroke=0)
c.setFillColor(HexColor('#f6f3e9'))
c.setFont('Helvetica-Bold', 12)
c.drawString(48, height-55, 'CLUBFLOW / SAMPLE APPLICATION')
c.setFont('Times-Roman', 34)
c.drawString(48, height-112, 'A little curiosity.')
c.drawString(48, height-153, 'A lot of possibilities.')
c.setFont('Helvetica', 12)
c.drawString(48, height-190, 'Fictional student portfolio - for prototype testing only')
y = height-270
sections = [
 ('PROFILE', ['A fictional second-year student interested in community projects,', 'clear communication and collaborative problem solving.']),
 ('EXPERIENCE', ['Student project / Content and coordination', 'Planned a small campus storytelling project with a four-person team.', 'Gathered feedback, edited short articles and prepared visual briefs.']),
 ('SKILLS', ['Writing and editing / Basic visual composition / Team coordination', 'Listening / Time management / Learning through experimentation']),
 ('AVAILABILITY', ['Available for the club interview on 10 November 2026.', 'Actual assignments are shown in the ClubFlow scheduling screen.']),
]
for title, lines in sections:
    c.setFillColor(HexColor('#183c35')); c.setFont('Helvetica-Bold', 11)
    c.drawString(48, y, title); y -= 26
    c.setFillColor(HexColor('#39483f')); c.setFont('Helvetica', 12)
    for line in lines:
        c.drawString(48, y, line); y -= 20
    y -= 30
c.setStrokeColor(HexColor('#dce2da')); c.line(48, 62, width-48, 62)
c.setFillColor(HexColor('#59665f')); c.setFont('Helvetica', 10)
c.drawString(48, 43, 'No real name, student number, contact details or academic record.'); c.drawRightString(width-48, 43, '01')
c.showPage(); c.save()
print(output)
