import pdfMake from 'pdfmake/build/pdfmake'
import fonts from 'pdfmake/build/vfs_fonts'
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces'
import type { LectureReport, Question } from '../api/types'
import { formatTime, formatDate } from './format'

pdfMake.addVirtualFileSystem(fonts)

function questionList(questions: Question[]): Content {
  if (!questions.length) return 'Нет вопросов'
  return questions.map((q) => ({
    stack: [
      { text: q.text, bold: true },
      {
        text: 'Голосов: ' + q.votes + (q.status === 'answered' ? '    Полезно: ' + q.helpful_count : ''),
        color: '#426696',
        fontSize: 10,
      },
      ...(q.answer ? [{ text: q.answer, marginTop: 4 }] : []),
    ],
    marginBottom: 10,
  }))
}

export async function downloadReport(r: LectureReport) {
  const { lecture: l, timeline } = r
  const peak = Math.max(1, ...timeline.map((p) => p.count))
  const step = 500 / Math.max(timeline.length, 1)
  const doc: TDocumentDefinitions = {
    info: { title: l.title },
    pageMargins: [46, 46, 46, 52],
    defaultStyle: { fontSize: 11, color: '#102640', lineHeight: 1.18 },
    styles: { heading: { bold: true, fontSize: 15, margin: [0, 15, 0, 6], color: '#145cb4' } },
    footer: (page, pages) => ({ text: 'Отклик    /    ' + page + ' из ' + pages, alignment: 'center', fontSize: 9 }),
    content: [
      {
        text: l.discipline + '   /   ' + formatDate(l.started_at) + '   ' + formatTime(l.started_at),
        color: '#145cb4',
      },
      { text: l.title, bold: true, fontSize: 22, marginBottom: 6 },
      l.teacher_name + '    ·    ' + r.duration_min + ' мин',
      {
        text: 'Участников: ' + r.participants + '    Пик онлайн: ' + r.peak_online + '    Сигналов: ' + r.signals_total,
        marginTop: 12,
      },
      { text: '«Мне непонятно» по минутам', style: 'heading' },
      {
        canvas: [
          { type: 'line', x1: 0, x2: 500, y1: 81, y2: 81, lineColor: '#cad7ec' },
          ...timeline.map((p, i) => {
            const h = (80 * p.count) / peak
            const w = Math.min(20, step * 0.8)
            return {
              type: 'rect' as const,
              x: (i + 0.5) * step - w / 2,
              y: 80 - h,
              w,
              h,
              color: p.count === peak ? '#dc5456' : '#216ddb',
            }
          }),
        ],
      },
      timeline.length
        ? formatTime(timeline[0].at) +
          ' — ' +
          formatTime(timeline[timeline.length - 1].at) +
          '   ·   Каждый столбец показывает число студентов за минуту.'
        : '',
      ...r.peaks.map((p) => formatTime(p.at) + '    ' + p.count + ' чел.   ' + (p.topic ?? '')),
      ...(r.topics.length
        ? [
            { text: 'Темы лекции', style: 'heading' },
            ...r.topics.map(
              (t) =>
                formatTime(t.started_at) +
                '   ' +
                t.title +
                '    ·    Отметили затруднение: ' +
                t.students +
                '    Вопросов: ' +
                t.questions,
            ),
          ]
        : []),
      ...(l.status === 'finished'
        ? [
            {
              text:
                'Разобрано к концу пары: ' +
                r.answered_by_end +
                ' из ' +
                (r.answered.length + r.unanswered.length) +
                '    После пары: ' +
                (r.answered.length - r.answered_by_end),
              marginTop: 14,
            },
          ]
        : []),
      { text: 'Без ответа · ' + r.unanswered.length, style: 'heading' },
      questionList(r.unanswered),
      { text: 'Разобрано · ' + r.answered.length, style: 'heading' },
      questionList(r.answered),
      {
        text: 'Скрытых вопросов: ' + r.hidden_count + '    Раскрытий автора: ' + r.disclosures,
        fontSize: 9,
        color: '#55708e',
      },
    ],
  }
  await pdfMake.createPdf(doc).download('Отклик-' + l.id + '.pdf')
}
