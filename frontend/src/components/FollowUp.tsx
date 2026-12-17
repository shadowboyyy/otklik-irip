import { Alert, App, Button, Card, Checkbox, Collapse, Flex, Input, Modal, Typography } from 'antd'
import { BookOpen, Check, MessageSquareText } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, ApiError } from '../api/client'
import type { Question } from '../api/types'

export function WrittenReply({ text }: { text: string }) {
  return (
    <div style={{ borderInlineStart: '3px solid #4698ff', paddingInlineStart: 12, marginBlock: 10 }}>
      <Typography.Text type="secondary">Ответ преподавателя</Typography.Text>
      <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{text}</div>
    </div>
  )
}

export function AnswerEditor({ question, saved }: { question: Question; saved: () => void }) {
  const { message } = App.useApp()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState('')
  const [title, setTitle] = useState('')
  const [share, setShare] = useState(false)
  const edit = () => {
    setText(question.answer ?? '')
    setTitle(question.faq_title ?? '')
    setShare(!!question.faq_title)
    setOpen(true)
  }
  const save = async () => {
    setBusy(true)
    try {
      await api.post('/api/teacher/questions/' + question.id + '/answer', {
        text: text.trim(),
        faq_title: share ? title.trim() : null,
      })
      setOpen(false)
      message.success('Ответ опубликован')
      saved()
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не удалось сохранить ответ')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Button className="no-print" size="small" icon={<MessageSquareText size={14} />} onClick={edit}>
        {question.answer ? 'Изменить ответ' : 'Ответить письменно'}
      </Button>
      <Modal
        title="Ответ участникам лекции"
        open={open}
        onCancel={() => setOpen(false)}
        confirmLoading={busy}
        okText="Опубликовать"
        cancelText="Отмена"
        onOk={save}
        okButtonProps={{ disabled: !text.trim() || (share && !title.trim()) }}
      >
        <Flex vertical gap={16}>
          <Typography.Text style={{ overflowWrap: 'anywhere' }}>{question.text}</Typography.Text>
          <Input.TextArea
            aria-label="Текст ответа"
            autoSize={{ minRows: 4, maxRows: 10 }}
            maxLength={3000}
            placeholder="Объясните сложный момент или приведите пример"
            value={text}
            onChange={(e) => setText(e.target.value)}
            showCount
          />
          <Checkbox checked={share} onChange={(e) => setShare(e.target.checked)}>
            Добавить в частые вопросы курса
          </Checkbox>
          {share && (
            <>
              <Input
                placeholder="Общая формулировка вопроса"
                aria-label="Вопрос для курса"
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Typography.Text type="secondary">
                Эту формулировку и ответ увидят все группы вашей дисциплины. Уберите личные данные.
              </Typography.Text>
            </>
          )}
        </Flex>
      </Modal>
    </>
  )
}

export function HelpfulButton({
  id,
  checked,
  count,
  onChange,
}: {
  id: number
  checked: boolean
  count: number
  onChange: (checked: boolean, count: number) => void
}) {
  const { message } = App.useApp()
  const [busy, setBusy] = useState(false)
  async function toggle() {
    setBusy(true)
    try {
      const total = await api.post<number>('/api/questions/' + id + '/helpful', { helpful: !checked })
      onChange(!checked, total)
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не удалось обновить отметку')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Button
      aria-pressed={checked}
      loading={busy}
      onClick={toggle}
      type={checked ? 'primary' : 'default'}
      icon={checked && <Check size={15} />}
    >
      Полезно · {count}
    </Button>
  )
}

type Item = { title: string; answer: string }

export function CourseFaq({ lectureId, showEmpty = false }: { lectureId: number; showEmpty?: boolean }) {
  const [items, setItems] = useState<Item[]>([])
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState('')
  useEffect(() => {
    let active = true
    api
      .get<Item[]>('/api/lectures/' + lectureId + '/faq')
      .then((data) => {
        if (active) setItems(data)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [lectureId])
  if (failed) return <Alert type="warning" title="Не удалось загрузить частые вопросы курса" />
  if (!items.length) return showEmpty ? <span>Частых вопросов пока нет</span> : null
  const matches = items.filter((q) => (q.title + ' ' + q.answer).toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <Card
      className="no-print"
      size="small"
      title={
        <Flex align="center" gap={8}>
          <BookOpen size={17} />
          Частые вопросы курса
        </Flex>
      }
    >
      <Flex vertical gap={10}>
        <Input
          allowClear
          placeholder="Поиск по вопросам и ответам"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {matches.length ? (
          <Collapse
            key={search}
            ghost
            items={matches.map((q, index) => ({
              key: index,
              label: q.title,
              children: <WrittenReply text={q.answer} />,
            }))}
          />
        ) : (
          'Совпадений нет'
        )}
      </Flex>
    </Card>
  )
}
