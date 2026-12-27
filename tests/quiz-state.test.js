import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// Test the real browser render function against synthetic state, not protected content.
const script = readFileSync(new URL('../script.js', import.meta.url), 'utf8')
const source = script.slice(script.indexOf('        function renderQuiz() {'), script.indexOf('        function refreshAllViews() {'))
function runQuiz({ authorized, contentLoading, licenseVerified, questions = [] }) {
    function element() {
        return { innerHTML: '', textContent: '', className: '', children: [],
            setAttribute() {}, appendChild(child) { this.children.push(child) },
            querySelectorAll() { return [] } }
    }
    const container = element(), title = element(), description = element()
    const idMap = { 'quiz-container': container, 'quiz-week-title': title, 'quiz-week-description': description }
    const sandbox = {
        state: { authorized }, contentLoading, licenseVerified,
        document: { getElementById: id => idMap[id], createElement: element },
        getActiveWeekId: () => 'a', ALL_WEEKS: [{ id: 'a', label: '1. Hafta' }],
        getQuizQuestions: () => questions, getWeekProgress: () => ({ quizAnswers: {} }),
        escapeHtml: String, buildContentLoadingCardHtml: title => title,
    }
    runInNewContext(source + '\nrenderQuiz()', sandbox)
    return { description: description.textContent, result: container.innerHTML, cards: container.children }
}

test('misafir görünümü gerçek soru sayısını tahmin etmez', () => {
    const result = runQuiz({ authorized: false, contentLoading: false, licenseVerified: false })
    assert.match(result.description, /lisans korumalı/i)
    assert.match(result.cards[0].innerHTML, /Pekiştirme Testi Lisans Korumalı/)
    assert.doesNotMatch(result.description + result.cards[0].innerHTML, /6 Soruluk|henüz (eklenmedi|yayınlanmadı)/i)
})
test('yükleniyor, doğrulanamadı ve yayınlanmadı durumları ayrıdır', () => {
    const states = [
        [true, false, /yükleniyor/i],
        [false, false, /doğrulanamadı/i],
        [false, true, /yayınlanmadı/i],
    ]
    for (const [contentLoading, licenseVerified, expected] of states) {
        const result = runQuiz({ authorized: true, contentLoading, licenseVerified })
        assert.match(result.description, expected)
        assert.match(result.result, expected)
    }
})
test('doğrulanmış içerikte gerçek sayı kullanılır', () => {
    const questions = [{ id: 1, question: 'Sentetik soru', options: ['A', 'B'], correct: 0, explanation: 'Sentetik açıklama' }]
    const result = runQuiz({ authorized: true, contentLoading: false, licenseVerified: true, questions })
    assert.match(result.description, /^1 soru/)
    assert.equal(result.cards.length, 1)
})
