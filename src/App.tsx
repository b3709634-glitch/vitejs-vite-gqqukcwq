import { useState, useRef, useEffect } from 'react';

const ALPHABET = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');

const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function App() {
  const [questions, setQuestions] = useState({});
  const [activeLetter, setActiveLetter] = useState(null);
  const [openQuestion, setOpenQuestion] = useState(null);
  const [newQuestionName, setNewQuestionName] = useState('');
  const [newEntry, setNewEntry] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [view, setView] = useState('alphabet');
  const [searchQuery, setSearchQuery] = useState('');
  const recRef = useRef(null);

  useEffect(() => {
    const stored = localStorage.getItem('q_classifier_v2');
    if (stored) setQuestions(JSON.parse(stored));
  }, []);

  const save = (data) => {
    setQuestions(data);
    localStorage.setItem('q_classifier_v2', JSON.stringify(data));
  };

  const addQuestion = () => {
    if (!newQuestionName.trim()) return;
    const letter = newQuestionName.trim()[0].toUpperCase();
    const id = Date.now().toString();
    const updated = {
      ...questions,
      [letter]: [
        ...(questions[letter] || []),
        { id, name: newQuestionName.trim(), entries: [] },
      ],
    };
    save(updated);
    setNewQuestionName('');
    setActiveLetter(letter);
    setView('list');
  };

  const addEntry = () => {
    if (!newEntry.trim() || !openQuestion) return;
    const letter = openQuestion.letter;
    const updated = { ...questions };
    const qList = updated[letter].map((q) =>
      q.id === openQuestion.id
        ? {
            ...q,
            entries: [
              ...q.entries,
              { date: new Date().toISOString(), text: newEntry.trim() },
            ],
          }
        : q
    );
    updated[letter] = qList;
    save(updated);
    const updatedQ = updated[letter].find((q) => q.id === openQuestion.id);
    setOpenQuestion({ ...updatedQ, letter });
    setNewEntry('');
  };

  const startRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Браузер не поддерживает голосовой ввод');
    const rec = new SR();
    rec.lang = 'ru-RU';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join('');
      setNewEntry(transcript);
    };
    rec.start();
    recRef.current = rec;
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (recRef.current) recRef.current.stop();
    setIsRecording(false);
  };

  const deleteEntry = (idx) => {
    const letter = openQuestion.letter;
    const updated = { ...questions };
    const qList = updated[letter].map((q) =>
      q.id === openQuestion.id
        ? { ...q, entries: q.entries.filter((_, i) => i !== idx) }
        : q
    );
    updated[letter] = qList;
    save(updated);
    const updatedQ = updated[letter].find((q) => q.id === openQuestion.id);
    setOpenQuestion({ ...updatedQ, letter });
  };

  const deleteQuestion = (letter, id) => {
    const updated = { ...questions };
    updated[letter] = updated[letter].filter((q) => q.id !== id);
    if (updated[letter].length === 0) delete updated[letter];
    save(updated);
    setView('list');
    setOpenQuestion(null);
  };

  const lettersWithData = Object.keys(questions);
  const allQuestions = Object.entries(questions)
    .flatMap(([letter, qs]) => qs.map((q) => ({ ...q, letter })))
    .filter((q) => q.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const s = {
    bg: '#f5f2ee',
    surface: '#ffffff',
    surfaceAlt: '#faf8f5',
    border: '#e0d8ce',
    borderStrong: '#c8bfb0',
    accent: '#7c6a52',
    accentLight: '#a08060',
    text: '#2a2018',
    textMid: '#7a6a58',
    textLight: '#b0a090',
    danger: '#c0392b',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: s.bg,
        fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
        color: s.text,
      }}
    >
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-track{background:${s.bg}}
        ::-webkit-scrollbar-thumb{background:${s.border};border-radius:3px}
        input::placeholder,textarea::placeholder{color:${s.textLight}}
        button:focus{outline:none}
      `}</style>

      {/* Header */}
      <div
        style={{
          background: s.surface,
          borderBottom: `1px solid ${s.border}`,
          padding: '20px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {view !== 'alphabet' && (
            <button
              onClick={() => {
                setView(view === 'question' ? 'list' : 'alphabet');
                setOpenQuestion(null);
              }}
              style={{
                background: 'none',
                border: `1px solid ${s.border}`,
                color: s.textMid,
                cursor: 'pointer',
                fontSize: '15px',
                padding: '5px 12px',
                borderRadius: '4px',
              }}
            >
              ← Назад
            </button>
          )}
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: '20px',
                fontWeight: 'normal',
                letterSpacing: '0.06em',
                color: s.accent,
              }}
            >
              {view === 'alphabet'
                ? 'АРХИВ ВОПРОСОВ'
                : view === 'list'
                ? `Буква «${activeLetter}»`
                : openQuestion?.name}
            </h1>
            {view === 'alphabet' && (
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: '11px',
                  color: s.textLight,
                  letterSpacing: '0.14em',
                }}
              >
                ЛИЧНЫЙ КЛАССИФИКАТОР
              </p>
            )}
          </div>
        </div>
        <input
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setView(e.target.value ? 'search' : 'alphabet');
          }}
          placeholder="Поиск по вопросам..."
          style={{
            background: s.surfaceAlt,
            border: `1px solid ${s.border}`,
            borderRadius: '5px',
            padding: '8px 16px',
            color: s.text,
            fontSize: '13px',
            width: '230px',
            outline: 'none',
          }}
        />
      </div>

      <div
        style={{
          flex: 1,
          padding: '32px',
          maxWidth: '860px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        {/* Add new */}
        {view !== 'question' && (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '32px' }}>
            <input
              value={newQuestionName}
              onChange={(e) => setNewQuestionName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addQuestion()}
              placeholder="Название нового вопроса..."
              style={{
                flex: 1,
                background: s.surface,
                border: `1px solid ${s.border}`,
                borderRadius: '5px',
                padding: '11px 18px',
                color: s.text,
                fontSize: '14px',
                outline: 'none',
                boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
              }}
            />
            <button
              onClick={addQuestion}
              style={{
                background: s.accent,
                color: '#fff',
                border: 'none',
                borderRadius: '5px',
                padding: '11px 24px',
                cursor: 'pointer',
                fontSize: '13px',
                letterSpacing: '0.06em',
                fontWeight: 'bold',
                boxShadow: '0 2px 8px rgba(124,106,82,0.25)',
              }}
            >
              + ДОБАВИТЬ
            </button>
          </div>
        )}

        {/* Search */}
        {view === 'search' && (
          <div>
            <p
              style={{
                fontSize: '11px',
                color: s.textLight,
                letterSpacing: '0.1em',
                marginBottom: '14px',
              }}
            >
              НАЙДЕНО: {allQuestions.length}
            </p>
            {allQuestions.map((q) => (
              <div
                key={q.id}
                onClick={() => {
                  setOpenQuestion(q);
                  setActiveLetter(q.letter);
                  setView('question');
                }}
                style={{
                  padding: '16px 20px',
                  marginBottom: '8px',
                  background: s.surface,
                  border: `1px solid ${s.border}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                  transition: 'box-shadow 0.2s',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.boxShadow =
                    '0 4px 16px rgba(0,0,0,0.09)')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.boxShadow =
                    '0 1px 4px rgba(0,0,0,0.04)')
                }
              >
                <span style={{ fontSize: '15px' }}>{q.name}</span>
                <span style={{ fontSize: '11px', color: s.textLight }}>
                  [{q.letter}] · {q.entries.length} записей
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Alphabet */}
        {view === 'alphabet' && (
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(62px, 1fr))',
                gap: '8px',
                marginBottom: '36px',
              }}
            >
              {ALPHABET.map((letter) => {
                const has = lettersWithData.includes(letter);
                const count = questions[letter]?.length || 0;
                return (
                  <button
                    key={letter}
                    onClick={() => {
                      if (has) {
                        setActiveLetter(letter);
                        setView('list');
                      }
                    }}
                    style={{
                      background: has ? s.surface : s.surfaceAlt,
                      border: `1px solid ${has ? s.accentLight : s.border}`,
                      borderRadius: '6px',
                      padding: '14px 8px',
                      cursor: has ? 'pointer' : 'default',
                      color: has ? s.accent : s.textLight,
                      fontSize: '18px',
                      fontFamily: 'Palatino, serif',
                      position: 'relative',
                      boxShadow: has
                        ? '0 2px 8px rgba(124,106,82,0.12)'
                        : 'none',
                      transition: 'all 0.15s',
                      fontWeight: has ? 'bold' : 'normal',
                    }}
                    onMouseEnter={(e) => {
                      if (has) {
                        e.currentTarget.style.background = '#fdf9f4';
                        e.currentTarget.style.boxShadow =
                          '0 4px 16px rgba(124,106,82,0.18)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (has) {
                        e.currentTarget.style.background = s.surface;
                        e.currentTarget.style.boxShadow =
                          '0 2px 8px rgba(124,106,82,0.12)';
                      }
                    }}
                  >
                    {letter}
                    {has && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '4px',
                          right: '6px',
                          fontSize: '9px',
                          color: s.accentLight,
                        }}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div
              style={{ borderTop: `1px solid ${s.border}`, paddingTop: '20px' }}
            >
              <p
                style={{
                  fontSize: '12px',
                  color: s.textLight,
                  letterSpacing: '0.1em',
                }}
              >
                ВСЕГО ВОПРОСОВ: {Object.values(questions).flat().length} · БУКВ
                В АРХИВЕ: {lettersWithData.length}
              </p>
            </div>
          </div>
        )}

        {/* List */}
        {view === 'list' && activeLetter && (
          <div>
            {(questions[activeLetter] || []).length === 0 && (
              <p
                style={{
                  color: s.textLight,
                  textAlign: 'center',
                  paddingTop: '60px',
                  fontStyle: 'italic',
                }}
              >
                Нет вопросов на букву «{activeLetter}»
              </p>
            )}
            {(questions[activeLetter] || []).map((q) => (
              <div
                key={q.id}
                onClick={() => {
                  setOpenQuestion({ ...q, letter: activeLetter });
                  setView('question');
                }}
                style={{
                  padding: '18px 24px',
                  marginBottom: '10px',
                  background: s.surface,
                  border: `1px solid ${s.border}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                  transition: 'box-shadow 0.2s',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.boxShadow =
                    '0 4px 16px rgba(0,0,0,0.09)')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.boxShadow =
                    '0 1px 4px rgba(0,0,0,0.04)')
                }
              >
                <div>
                  <div style={{ fontSize: '16px', marginBottom: '4px' }}>
                    {q.name}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: s.textLight,
                      letterSpacing: '0.07em',
                    }}
                  >
                    {q.entries.length} записей в дневнике
                  </div>
                </div>
                <span style={{ color: s.borderStrong, fontSize: '18px' }}>
                  →
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Question diary */}
        {view === 'question' && openQuestion && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginBottom: '20px',
              }}
            >
              <button
                onClick={() => {
                  if (confirm('Удалить вопрос?'))
                    deleteQuestion(openQuestion.letter, openQuestion.id);
                }}
                style={{
                  background: 'none',
                  border: `1px solid ${s.border}`,
                  color: s.textLight,
                  padding: '6px 14px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                Удалить вопрос
              </button>
            </div>

            {/* New entry */}
            <div
              style={{
                background: s.surface,
                border: `1px solid ${s.border}`,
                borderRadius: '8px',
                padding: '24px',
                marginBottom: '28px',
                boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  color: s.textLight,
                  letterSpacing: '0.12em',
                  marginBottom: '12px',
                }}
              >
                НОВАЯ ЗАПИСЬ ·{' '}
                {new Date().toLocaleDateString('ru-RU', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </div>
              <textarea
                value={newEntry}
                onChange={(e) => setNewEntry(e.target.value)}
                placeholder="Начните говорить или пишите здесь свои мысли..."
                rows={5}
                style={{
                  width: '100%',
                  background: s.surfaceAlt,
                  border: `1px solid ${s.border}`,
                  borderRadius: '5px',
                  padding: '14px',
                  color: s.text,
                  fontSize: '14px',
                  lineHeight: '1.75',
                  resize: 'vertical',
                  outline: 'none',
                  fontFamily: 'Palatino, serif',
                }}
              />
              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  style={{
                    background: isRecording ? '#fdf0ef' : s.surfaceAlt,
                    border: `1px solid ${isRecording ? '#e8a09a' : s.border}`,
                    color: isRecording ? s.danger : s.textMid,
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: isRecording ? s.danger : s.textLight,
                      display: 'inline-block',
                      animation: isRecording ? 'pulse 1s infinite' : 'none',
                    }}
                  />
                  {isRecording ? 'СТОП' : '● ЗАПИСАТЬ ГОЛОС'}
                </button>
                <button
                  onClick={addEntry}
                  style={{
                    flex: 1,
                    background: s.accent,
                    color: '#fff',
                    border: 'none',
                    borderRadius: '5px',
                    padding: '10px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 'bold',
                    letterSpacing: '0.06em',
                    boxShadow: '0 2px 8px rgba(124,106,82,0.2)',
                  }}
                >
                  СОХРАНИТЬ ЗАПИСЬ
                </button>
              </div>
            </div>

            {/* Entries */}
            <p
              style={{
                fontSize: '11px',
                color: s.textLight,
                letterSpacing: '0.12em',
                marginBottom: '14px',
              }}
            >
              ДНЕВНИК · {openQuestion.entries.length} ЗАПИСЕЙ
            </p>
            {openQuestion.entries.length === 0 && (
              <p
                style={{
                  color: s.textLight,
                  textAlign: 'center',
                  padding: '40px 0',
                  fontStyle: 'italic',
                }}
              >
                Дневник пуст. Добавьте первую мысль.
              </p>
            )}
            {[...openQuestion.entries].reverse().map((entry, idx) => {
              const realIdx = openQuestion.entries.length - 1 - idx;
              return (
                <div
                  key={idx}
                  style={{
                    background: s.surface,
                    border: `1px solid ${s.border}`,
                    borderLeft: `3px solid ${s.accentLight}`,
                    borderRadius: '0 6px 6px 0',
                    padding: '18px 22px',
                    marginBottom: '12px',
                    position: 'relative',
                    boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '11px',
                      color: s.textLight,
                      letterSpacing: '0.09em',
                      marginBottom: '10px',
                    }}
                  >
                    {formatDate(entry.date)}
                  </div>
                  <p
                    style={{
                      margin: 0,
                      lineHeight: '1.8',
                      fontSize: '14px',
                      color: s.text,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {entry.text}
                  </p>
                  <button
                    onClick={() => {
                      if (confirm('Удалить запись?')) deleteEntry(realIdx);
                    }}
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '14px',
                      background: 'none',
                      border: 'none',
                      color: s.border,
                      cursor: 'pointer',
                      fontSize: '18px',
                    }}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
