import writeExcelFile from 'write-excel-file/browser'
import { today, korea } from './dates'

const headings = [
  '학생 이름',
  '훈련 날짜',
  '제목',
  '훈련 내용',
  '궁금한 내용',
  '답변 상태',
  '강사 답글',
  '작성 일시 (한국)',
  '답변 일시 (한국)',
]
const widths = [19, 18, 35, 52, 46, 16, 52, 23, 23]
// Student-entered text is always a string, including text beginning with "=".
function cells(record, i) {
  const items = [
    record.name,
    new Date(record.date + 'T00:00:00Z'),
    record.title,
    record.training,
    record.question,
    record.reply ? '답변 완료' : '답변 대기',
    record.reply,
    new Date(korea(new Date(record.created))),
    record.replied ? new Date(korea(new Date(record.replied))) : '',
  ]
  return items.map((value, j) => ({
    ...(value instanceof Date
      ? { type: Date, value, format: j === 1 ? 'yyyy-mm-dd' : 'yyyy-mm-dd hh:mm' }
      : { type: String, value }),
    wrap: true,
    alignVertical: 'top',
    align: [1, 5, 7, 8].includes(j) ? 'center' : 'left',
    backgroundColor: i % 2 ? '#F1F7F8' : '#FFFFFF',
    textColor: j === 5 ? (record.reply ? '#007077' : '#965705') : '#0A243B',
    bottomBorderStyle: 'thin',
    bottomBorderColor: '#D8E7EA',
  }))
}
export async function exportTraining(records) {
  const header = headings.map((value) => ({
    value,
    type: String,
    fontWeight: 'bold',
    backgroundColor: '#062B44',
    textColor: '#FFFFFF',
    height: 26,
    alignVertical: 'center',
  }))
  const sorted = [...records].sort(
    (a, b) =>
      a.name.localeCompare(b.name, 'ko') || a.date.localeCompare(b.date) || a.created - b.created,
  )
  const sheet = writeExcelFile(
    [header, ...sorted.map(cells)],
    {
      sheet: '훈련일지',
      stickyRowsCount: 1,
      stickyColumnsCount: 2,
      autoFilter: {
        from: { row: 1, column: 1 },
        to: { row: sorted.length + 1, column: headings.length },
      },
      columns: widths.map((width) => ({ width })),
      orientation: 'landscape',
      showGridLines: false,
    },
    { fontFamily: '맑은 고딕', fontSize: 11 },
  )
  await sheet.toFile('원스다이브_훈련일지_' + today() + '.xlsx')
}
