// Ders tamamlama butonu: Liquid Glass UI'nin GlassActionButton bileşeni (MIT, Bilal Abdullah Gürşen).
// Animasyonun kendisi (damla, spinner, tik, sweep dalgası) kütüphaneden gelir; burada yalnızca siteye bağlanır.
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

import './site-glass.jsx'
import './theme-sweep.js'
import './mobile-tab-bar.jsx'
import './search.jsx'

import { GlassActionButton } from './.lg-src/src/components/liquid-glass/glass-action-button'

// Dalganın arkasından önüne: koyu, canlı, açık, soluk (dokümandaki "Pay now" demosunun yeşili).
const GREEN = ['#009646', '#35ba00', '#8ceb5a', '#c4ff78']
const WORK_MS = 600

function LessonAction({ defaultDone, record }) {
    const [done, setDone] = useState(defaultDone)
    const [resetKey, setResetKey] = useState(0)

    const setCompleted = (value) => {
        record.done = value
        setDone(value)
        record.onToggle(value)
    }

    return (
        <>
            {done && (
                <button
                    type="button"
                    className="ktu-lesson-undo"
                    onClick={() => {
                        setResetKey((n) => n + 1)
                        setCompleted(false)
                    }}
                >
                    Geri al
                </button>
            )}
            <GlassActionButton
                defaultDone={defaultDone}
                resetKey={resetKey}
                size="lg"
                material="tinted"
                className="ktu-lesson-btn toggle-complete-btn transition-colors duration-300"
                pendingLabel="Kaydediliyor"
                successLabel="Tamamlandı"
                onAction={() => new Promise((resolve) => setTimeout(resolve, WORK_MS))}
                sweep={{ from: 'center', colors: GREEN, change: () => setCompleted(true) }}
            >
                Bu Konuyu Anladım
            </GlassActionButton>
        </>
    )
}

// renderLessons() kartları baştan kurar. Buton her ders için bir kez oluşturulur ve yeni karta
// taşınır; böylece yarıda kalan animasyon silinmez.
const records = new Map()

window.ktuLessonAction = {
    mount(slot, lessonId, done, onToggle) {
        let record = records.get(lessonId)
        const isNew = !record
        if (isNew) {
            const host = document.createElement('div')
            host.className = 'ktu-lesson-action'
            record = { host, root: createRoot(host, { identifierPrefix: `${lessonId}-` }), done, version: 0 }
            records.set(lessonId, record)
        }
        record.onToggle = onToggle
        slot.replaceWith(record.host)
        // İlk kurulum ya da durum dışarıdan değiştiyse (bulut senkronu, başka kullanıcı) baştan çiz.
        if (isNew || record.done !== done) {
            record.done = done
            record.version += 1
            const draw = () => record.root.render(<LessonAction key={record.version} defaultDone={done} record={record} />)
            if (isNew) flushSync(draw)
            else draw()
        }
    },
}
