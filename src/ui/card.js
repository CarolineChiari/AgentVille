// The thread card: parked beside the selected villager, following it around the screen.
import { esc, ago, bytes, keepFocus, letGo, openLabel } from './dom.js'
import { STATUS_LABEL, needsInputLabel, transcriptProgress } from '../sim/status.js'
import { sprites } from '../render/sprites/registry.js'
import { ACCENTS, BADGE, PALETTE as P, PETALS } from '../render/sprites/palette.js'
import { DEFAULT_THEME, THEMES, THEME_IDS, finishedWords } from '../sim/themes.js'
import { NAME_MAX } from '../game/names.js'
import { PROMPT_MAX } from '../game/tasks.js'
import { FILTER_MINE, FILTER_UNASSIGNED, filterLabel, labelFilter } from '../game/boardfilter.js'
import { GROUP_NAME_MAX, sameName } from '../game/groups.js'
import { SPOTLIGHT_SPANS, timeLeft } from '../game/spotlight.js'

const GAP = 18
/** Files listed in a card's Built section before it offers the rest. */
const BUILT_MAX = 6
/** What each kind of change did to the file, in one character. */
const KIND_MARK = { created: '+', edited: '·', deleted: '−', renamed: '→' }

/** Issues listed on a board's card to start with, and how many more each Load more adds. */
const ISSUE_CARD_MAX = 8
const ISSUE_CARD_STEP = 8

/** A renamed thread's title says what it was called before. */
const wasTitle = (t) => (t.harnessTitle ? `${t.title} — was “${t.harnessTitle}”` : t.title)

/** The group picker's last choice, which asks for a name and makes a group of it. No group id has a colon. */
const NEW_GROUP = ':new'
/** The spotlight picker's choice while one is lit: leaves it as it is. No span id has a colon. */
const KEEP_SPOTLIGHT = ':keep'

export function createCard(root, village, { onTranscript = () => {}, onEditTasks = () => {}, onEditGroups = () => {}, onRecruit = () => {}, onPostMortem = () => {}, onSeePostMortem = () => {} } = {}) {
  const card = document.createElement('div')
  card.className = 'card'
  card.hidden = true
  root.appendChild(card)
  let shownId = null
  let shownKey = ''
  let tasksOpen = false // the task list stays open across re-renders of the same thread
  let replyBusy = false // whether the reply box on screen was drawn disabled
  const drafts = new Map() // unsent replies by thread id: in memory only, so switching cards doesn't lose one
  let handTo = '' // on a board's card: which free villager Send goes to, kept across re-renders
  let issuesShown = ISSUE_CARD_MAX // how far down a board's issue list we've loaded, reset per board
  let builtId = null // which thread the Built section is about
  let builtAt = 0 // the activity it was read at: a thread that has moved is read again
  let built = null // the last answer, or null while it is being read
  let builtAll = false // Show all: the whole list rather than the first few
  let renaming = null // the thread whose name is being typed; the card isn't redrawn under it
  let grouping = null // the thread a new group is being named for; the same

  /** Swap the title for a box to type a name in. */
  function startRename() {
    const t = village.thread(village.selected)
    const b = card.querySelector('.head b')
    if (!t || !b) return
    renaming = t.id
    const input = document.createElement('input')
    input.className = 'rename'
    input.maxLength = NAME_MAX
    input.value = t.title
    input.placeholder = t.harnessTitle || t.title
    input.title = 'Enter to keep, Esc to leave it. Empty gives back the name it came with.'
    input.setAttribute('aria-label', 'Name this session')
    b.replaceWith(input)
    input.focus()
    input.select()
  }

  function endRename(keep) {
    const input = card.querySelector('input.rename')
    const id = renaming
    renaming = null
    shownKey = '' // redraw with the title back in place
    if (keep && input && id) village.rename(id, input.value)
    else village.onChange()
  }

  /** Swap the group picker for a box to name a new group in; the thread goes into it. */
  function startGroup() {
    const t = village.thread(village.selected)
    const pick = card.querySelector('.group-pick select')
    if (!t || !pick) return
    grouping = t.id
    const input = document.createElement('input')
    input.className = 'new-group'
    input.maxLength = GROUP_NAME_MAX
    input.placeholder = 'Name the new group'
    input.title = 'Enter to make it and put this session in it, Esc to leave it'
    input.setAttribute('aria-label', 'Name the new group')
    pick.replaceWith(input)
    input.focus()
  }

  /** Make the group named and put the thread in it; a name the repo already has is that group. */
  function endGroup(keep) {
    const input = card.querySelector('input.new-group')
    const id = grouping
    grouping = null
    shownKey = '' // redraw with the picker back in place
    const t = keep && input?.value.trim() && id ? village.thread(id) : null
    const had = t && village.groupsOf(t.project).find((g) => sameName(g.name, input.value))
    const group = had ? had.id : t ? village.addGroup(t.project, input.value) : ''
    if (group && group !== t.group?.id) village.setGroup(id, group)
    else village.onChange()
  }

  card.addEventListener('keydown', (e) => {
    if (e.target.matches('textarea.reply')) {
      e.stopPropagation() // typing here is not a village shortcut
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        sendReply(e.target)
      }
      return
    }
    const box = e.target.matches('input.rename') ? endRename : e.target.matches('input.new-group') ? endGroup : null
    if (!box) return
    if (e.key === 'Enter') box(true)
    else if (e.key === 'Escape') box(false)
    else return
    e.preventDefault()
    e.stopPropagation()
  })

  // Clicking away keeps what was typed, as a rename in a file list does.
  card.addEventListener('focusout', (e) => {
    if (e.target.matches('input.rename') && renaming) endRename(true)
    else if (e.target.matches('input.new-group') && grouping) endGroup(true)
  })

  card.addEventListener('input', (e) => {
    if (e.target.matches('textarea.reply') && village.selected) drafts.set(village.selected, e.target.value)
  })

  /** The reply box's text, sent as a one-off task; the box empties only if it reached the thread. */
  const sending = new Set() // thread ids with a reply on its way: a second press would start a second continuation
  async function sendReply(box) {
    const id = village.selected
    const text = box.value.trim().slice(0, PROMPT_MAX)
    if (!id || !text || sending.has(id)) return
    const label = text.length > 40 ? `${text.slice(0, 39)}…` : text
    sending.add(id)
    try {
      if (await village.sendPrompt(id, label, text)) {
        // Only what was sent goes: words typed while it was on its way stay. The card may have been
        // redrawn meanwhile, so the box is looked up again rather than trusting the one pressed.
        if ((drafts.get(id) ?? '').trim().slice(0, PROMPT_MAX) === text) drafts.delete(id)
        const now = village.selected === id ? card.querySelector('textarea.reply') : null
        if (now && now.value.trim().slice(0, PROMPT_MAX) === text) now.value = ''
      }
    } finally {
      sending.delete(id)
    }
  }

  card.addEventListener('dblclick', (e) => {
    if (e.target.closest('.head b') && village.thread(village.selected) && !village.isFinished(village.selected)) startRename()
  })

  card.addEventListener('change', (e) => {
    if (e.target.matches('select[data-f="to"]')) handTo = e.target.value
    else if (e.target.matches('select[data-f="boardFilter"]')) {
      const bd = village.board(village.selected)
      letGo(card, e.target, () => {
        if (!bd) return
        issuesShown = ISSUE_CARD_MAX
        village.setBoardFilter(bd.project, e.target.value)
      })
    }
    else if (e.target.matches('select[data-f="spotlight"]')) {
      letGo(card, e.target, () => {
        if (e.target.value !== KEEP_SPOTLIGHT) village.spotlight(village.selected, e.target.value)
      })
    } else if (e.target.matches('select[data-f="marker"]')) {
      const [theme = '', marker = ''] = e.target.value.split('/')
      letGo(card, e.target, () => village.setSpotlightMarker(village.selected, theme, marker))
    } else if (e.target.matches('select[data-f="group"]')) {
      // Let go of it first: the card keeps a focused picker as it is, and this one has done its job.
      letGo(card, e.target, () => {
        if (e.target.value === NEW_GROUP) startGroup()
        else village.setGroup(village.selected, e.target.value)
      })
    }
  })

  card.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]')
    if (!b) return
    const act = b.dataset.act
    if (act === 'open') village.open()
    else if (act === 'viewed') village.viewed()
    else if (act === 'archive') village.archive()
    else if (act === 'postMortem') onPostMortem(village.selected)
    else if (act === 'seePostMortem') onSeePostMortem(village.selected)
    else if (act === 'restore') village.unarchive(village.selected)
    else if (act === 'openPr') village.openPr()
    else if (act === 'sendPr') village.sendPr(village.selected, card.querySelector('select[data-f="to"]')?.value || '')
    else if (act === 'recruitPr') {
      const f = village.flower(village.selected)
      if (f) onRecruit(f.project, village.prPrompt(village.selected))
    }
    else if (act === 'openThread') village.open(b.dataset.id)
    else if (act === 'threadPr') village.openThreadPr(village.selected, b.dataset.key)
    else if (act === 'transcript') onTranscript(b.dataset.id || village.selected)
    else if (act === 'inside') village.enter(village.selected)
    else if (act === 'close') village.select(null)
    else if (act === 'rename') startRename()
    else if (act === 'editGroups') {
      const t = village.thread(village.selected)
      if (t) onEditGroups(t.project)
    }
    else if (act === 'file') village.openFile(builtId, b.dataset.path)
    else if (act === 'moreFiles') {
      builtAll = true
      paintBuilt()
    } else if (act === 'openIssue') village.openIssue(b.dataset.issue)
    else if (act === 'sendIssue') village.sendIssue(b.dataset.issue, card.querySelector('select[data-f="to"]')?.value || '')
    else if (act === 'recruit') {
      const bd = village.board(village.selected)
      if (bd) onRecruit(bd.project, village.issuePrompt(b.dataset.issue))
    } else if (act === 'moreIssues') {
      const bd = village.board(village.selected)
      if (bd) {
        issuesShown += ISSUE_CARD_STEP
        const top = card.querySelector('ul.issues')?.scrollTop || 0
        keepFocus(card, () => fillBoard(bd))
        const list = card.querySelector('ul.issues')
        if (list) list.scrollTop = top // the refill resets it; stay where the reader was
      }
    } else if (act === 'issuesPage') {
      const bd = village.board(village.selected)
      if (bd) village.openIssuesPage(bd.project)
    } else if (act === 'tasks') {
      tasksOpen = !tasksOpen
      const t = village.thread(village.selected)
      if (t) {
        keepFocus(card, () => fill(t))
        drawAvatar(village.world.villager(village.selected))
      }
    } else if (act === 'reply') {
      const box = card.querySelector('textarea.reply')
      if (box) sendReply(box)
    } else if (act === 'editTasks') {
      const t = village.thread(village.selected)
      if (t) onEditTasks(t.project)
    } else if (act === 'task') {
      tasksOpen = false
      village.runTask(village.selected, b.dataset.task)
      shownKey = '' // redraw without the list on the next update
    }
  })

  /**
   * Archive, and look back on it: the session's own word and a reviewer's on what to learn from it.
   * Once one is held, the button goes to it instead.
   */
  function postMortemButton(t) {
    if (village.postMortemOf(t.id)) return '<button class="btn" data-act="seePostMortem" title="What its post mortem found">Post mortem ▸</button>'
    if (t.running) return '<button class="btn danger" disabled title="It’s still working: hold its post mortem once it stops">Post mortem</button>'
    return '<button class="btn danger" data-act="postMortem" title="Archive it, and ask it and a reviewer what to learn from it: lessons, changes to the instructions, and feedback for you">Post mortem</button>'
  }

  function fill(t) {
    const statusColor = { waiting: BADGE.waiting, blocked: BADGE.blocked, working: BADGE.working, done: BADGE.done, celebrating: BADGE.party }[t.status]
    const meta = [
      ['Repo', t.project],
      village.harnesses.filter((h) => h.detected).length > 1 && ['Agent', t.harnessName],
      t.worktree && ['Worktree', t.worktree],
      t.gitBranch && ['Branch', t.gitBranch],
      t.model && ['Model', t.model],
      ['Last activity', ago(t.lastActivityAt)],
      ['Transcript', bytes(t.sizeBytes)],
    ].filter(Boolean)
    card.innerHTML = `
      <div class="head">
        <canvas class="avatar" width="16" height="24"></canvas>
        <div style="min-width:0;flex:1">
          <b title="${esc(wasTitle(t))}">${t.villager ? `<span class="vname">${esc(t.villager)}</span> ` : ''}${esc(t.title)}</b>
          <span class="status" ${statusColor ? `style="color:${statusColor}"` : ''}>${esc(needsInputLabel(t.needsInput) || STATUS_LABEL[t.status] || '')}</span>
          ${t.needsInput && t.needsInputText ? `<q class="asking">${esc(t.needsInputText)}</q>` : ''}
        </div>
        <button class="btn" data-act="rename" title="Rename (or double-click the name)" aria-label="Rename">✎</button>
        <button class="btn" data-act="close" title="Close (Esc)" aria-label="Close">✕</button>
      </div>
      <ul class="meta">${meta.map(([k, v]) => `<li><span>${esc(k)}</span><span title="${esc(v)}">${esc(v)}</span></li>`).join('')}</ul>
      ${groupPicker(t)}
      ${spotlightPicker(t)}
      ${markerPicker(t)}
      <div class="bar" title="How far along the transcript is"><i style="width:${Math.round(transcriptProgress(t.sizeBytes) * 100)}%"></i></div>
      <div class="actions">
        <button class="btn primary" data-act="open" ${t.canOpen ? '' : 'disabled'}>${esc(openLabel(t, village.settings.openIn))}<kbd>↵</kbd></button>
        <button class="btn" data-act="transcript">Transcript<kbd>T</kbd></button>
        <button class="btn" data-act="inside" title="Step inside and see everything it has changed">Go inside<kbd>B</kbd></button>
        ${t.unread && !t.needsInput ? '<button class="btn" data-act="viewed" title="Mark it reviewed until it does something new">Reviewed<kbd>V</kbd></button>' : ''}
        <button class="btn" data-act="tasks" aria-expanded="${tasksOpen}">Tasks ${tasksOpen ? '▴' : '▾'}</button>
        <button class="btn danger" data-act="archive">Archive<kbd>⌫</kbd></button>
        ${postMortemButton(t)}
      </div>
      ${prList(t)}
      <div class="built"><h4>Built</h4>${builtSection()}</div>
      ${tasksOpen ? taskList(t) : ''}`
    drawMarker(t.id)
  }

  /**
   * Which of its repo's groups it is in, to put it in another or in none, or to make a new one and
   * put it in that. The flag beside it is the one its house flies.
   */
  function groupPicker(t) {
    const groups = village.groupsOf(t.project)
    const id = t.group?.id || ''
    const option = (value, label, on) => `<option value="${esc(value)}" ${on ? 'selected' : ''}>${esc(label)}</option>`
    return `<div class="group-pick">
      <span class="flag" ${t.group ? `style="background:${ACCENTS[t.group.color % ACCENTS.length]}"` : ''}></span>
      <label>Group <select data-f="group" title="Sessions in a group live side by side and fly its flag (G)">
        ${option('', 'None', !id)}${groups.map((g) => option(g.id, g.name, g.id === id)).join('')}${option(NEW_GROUP, 'New group…', false)}
      </select></label>
      ${groups.length ? `<button class="btn link" data-act="editGroups" title="${esc(`Every group in ${t.project}`)}">Edit</button>` : ''}
    </div>`
  }

  /**
   * Whether a big marker stands over it, and for how long: pick a span to light it (again, from
   * now), or Off. While it is lit the picker says how long is left.
   */
  function spotlightPicker(t) {
    const until = village.spotlightOf(t.id)
    const option = (value, label, on) => `<option value="${esc(value)}" ${on ? 'selected' : ''}>${esc(label)}</option>`
    return `<div class="group-pick spotlight-pick">
      <span class="flag" ${until ? `style="background:${P.spotlight}"` : ''}></span>
      <label>Spotlight <select data-f="spotlight" title="Hold a big marker up over it for a while, so you can follow it (F flies to it)">
        ${until ? option(KEEP_SPOTLIGHT, `On, ${timeLeft(until)}`, true) : ''}${option('', 'Off', !until)}
        ${SPOTLIGHT_SPANS.map((sp) => option(sp.id, `${until ? 'Restart for' : 'For'} ${sp.label}`, false)).join('')}
      </select></label>
    </div>`
  }

  /**
   * While it is spotlit, what is held up over it: its own theme's first marker, or any marker of
   * any theme, grouped by theme. The little picture beside it is the marker itself.
   */
  function markerPicker(t) {
    if (!village.spotlightOf(t.id)) return ''
    const now = village.spotlightMarker(t.id)
    const picked = village.spotlightPicked(t.id)
    const own = THEMES[now.theme]?.spotlights.find((m) => m.id === now.id)?.label || ''
    const option = (value, label, on) => `<option value="${esc(value)}" ${on ? 'selected' : ''}>${esc(label)}</option>`
    const groups = THEME_IDS.map((id) => `<optgroup label="${esc(THEMES[id].label)}">${
      THEMES[id].spotlights.map((m) => option(`${id}/${m.id}`, m.label, picked && now.theme === id && now.id === m.id)).join('')
    }</optgroup>`).join('')
    return `<div class="group-pick spotlight-pick">
      <canvas class="marker" width="11" height="12" title="${esc(own)}"></canvas>
      <label>Marker <select data-f="marker" title="What is held up over it: any theme's">
        ${option('', picked ? 'Its own theme’s' : `Its own theme’s: ${own}`, !picked)}${groups}
      </select></label>
    </div>`
  }

  /** The marker in the card's marker picker, as it stands over the villager. */
  function drawMarker(id) {
    const c = card.querySelector('canvas.marker')
    if (!c) return
    const m = village.spotlightMarker(id)
    const g = c.getContext('2d')
    g.clearRect(0, 0, c.width, c.height)
    g.drawImage(sprites.get(`fx.spotlight.${m.id}`, 0, m.theme === DEFAULT_THEME ? undefined : { theme: m.theme }), 0, 0)
  }

  /** Every PR the conversation is behind, each a link to it on GitHub. Nothing at all when there are none. */
  function prList(t) {
    const prs = village.threadPrs(t)
    if (!prs.length) return ''
    const row = (p) => {
      const state = p.state === 'MERGED' ? 'merged' : p.state === 'OPEN' ? 'open' : ''
      const mark = state === 'merged' ? '✓' : state === 'open' ? '✦' : '·'
      return `<li><button class="btn link pr" data-act="threadPr" data-key="${esc(p.key)}" title="${esc(`Open PR #${p.number}${p.title ? ` — ${p.title}` : ''}${state ? ` (${state})` : ''} on GitHub`)}">
        <span class="mark ${state}">${mark}</span><span class="num">#${p.number}</span><span class="name">${esc(p.title || p.url.replace(/^https:\/\/github\.com\//, ''))}</span>
      </button></li>`
    }
    return `<div class="prs"><h4>PR${prs.length === 1 ? '' : 's'}</h4><ul>${prs.map(row).join('')}</ul></div>`
  }

  /** The ready-made tasks, or why there are none right now. */
  function taskList(t) {
    const busy = Boolean(t.running || t.needsInput)
    replyBusy = busy
    // A live question can't be answered from outside the harness, so the box says so and Open is the way in.
    const why = t.needsInput ? 'It is waiting on a question. Answer it with Open.' : 'Busy right now. You can tell it something once it stops.'
    const reply = `<div class="reply-box">
      <textarea class="reply" rows="2" maxlength="${PROMPT_MAX}" placeholder="Tell it something…" aria-label="Tell ${esc(t.villager)} something" ${busy ? 'disabled' : ''}>${busy ? '' : esc(drafts.get(t.id) || '')}</textarea>
      <button class="btn" data-act="reply" ${busy ? 'disabled' : ''} title="Cmd/Ctrl+Enter">Send</button>
      <p class="note">${busy ? why : 'Cmd/Ctrl+Enter sends. It goes the way tasks go.'}</p>
    </div>`
    if (busy) return `<div class="tasks"><p class="note">Busy right now. Tasks can go once it stops.</p>${reply}</div>`
    // Only Claude Code resumes a thread with a prompt; the server falls back to a new session.
    const how = t.harness === 'claude-code'
      ? (village.settings.taskIn === 'background' ? 'Continues this conversation quietly in the background, with no window; it stops at the first permission prompt.'
        : village.settings.taskIn === 'terminal' ? 'Continues this conversation in a terminal, or starts a new session here if it can’t.'
          : 'Continues this conversation where you open threads (the task goes on the clipboard in VS Code and the Claude app), or starts a new session here if it can’t.')
      : `Starts a new ${esc(t.harnessName || 'agent')} session in this folder.`
    return `<div class="tasks">
      ${village.tasksFor(t.project).map((x) => `<button class="btn${x.id.startsWith('c-') ? ' custom' : ''}" data-act="task" data-task="${esc(x.id)}" title="${esc(x.prompt)}">${esc(x.label)}</button>`).join('')}
      <button class="btn link" data-act="editTasks" title="Add tasks of your own for ${esc(t.project)}">+ Edit tasks</button>
      <p class="note">${how}</p>
      ${reply}
    </div>`
  }

  /**
   * Read what the thread changed, unless we already have it for exactly this thread at exactly
   * this activity. A thread that has moved on has more to show, so it is read again; the server
   * caches on the transcript's own mtime and size, so a read that finds nothing new is cheap.
   */
  function ensureBuilt(t) {
    if (builtId === t.id && builtAt === t.lastActivityAt) return
    // A different thread: start blank. The same one, moved on: keep what is up while it re-reads.
    if (builtId !== t.id) {
      built = null
      builtAll = false
    }
    builtId = t.id
    builtAt = t.lastActivityAt
    const forId = t.id
    const forAt = t.lastActivityAt
    village.changes(t.id).then((r) => {
      // The selection moved on while this was in flight: that answer is about someone else now.
      if (builtId !== forId || builtAt !== forAt) return
      built = r
      paintBuilt()
    })
  }

  /** The files this session touched, most worked-over first. Clicking one opens it in the editor. */
  function builtSection() {
    if (!built) return '<p class="note">Reading what it changed…</p>'
    if (!built.ok) return `<p class="note">${esc(built.error || 'Nothing to read.')}</p>`
    const files = built.files || []
    if (!files.length) return '<p class="note">No files changed yet.</p>'
    const shown = builtAll ? files : files.slice(0, BUILT_MAX)
    const rest = files.length - shown.length + (built.more || 0)
    const row = (f) => {
      const why = `${f.kind} · ${f.edits} edit${f.edits === 1 ? '' : 's'} · ${ago(f.at)}${f.outside ? ' · outside this repo' : ''}`
      // A path outside the repo is shown for what it says, but there is no folder to open it under.
      // The folder is what gives way when the card is narrow; the file's own name always shows.
      const cut = f.path.lastIndexOf('/') + 1
      return `<li><button class="btn link file" data-act="file" data-path="${esc(f.path)}" title="${esc(`${f.path} — ${why}`)}" ${f.outside ? 'disabled' : ''}>
        <span class="mark">${esc(KIND_MARK[f.kind] || '·')}</span><span class="dir">${esc(f.path.slice(0, cut))}</span><span class="name">${esc(f.path.slice(cut))}</span>${f.edits > 1 ? `<span class="n">${f.edits}</span>` : ''}
      </button></li>`
    }
    return `<ul class="files">${shown.map(row).join('')}</ul>${
      rest > 0 ? `<button class="btn link" data-act="moreFiles">${rest} more</button>` : ''
    }`
  }

  /** Redraw only the Built section, so a slow read never rebuilds the card under the pointer. */
  function paintBuilt() {
    const slot = card.querySelector('.built')
    if (slot) keepFocus(card, () => { slot.innerHTML = `<h4>Built</h4>${builtSection()}` })
  }

  /** Sprite params in a flower's own plot's theme, so a card shows what the plot shows. */
  const themed = (p, theme) => (theme === DEFAULT_THEME ? p : { ...p, theme })

  /** Looking back at a finished thread: its flower, what kind of work it was, and when. */
  function fillFinished(t, f) {
    const color = PETALS[f.color % PETALS.length]
    const meta = [
      ['Repo', t.project],
      t.group && ['Group', t.group.name],
      t.worktree && ['Worktree', t.worktree],
      t.gitBranch && ['Branch', t.gitBranch],
      t.model && ['Model', t.model],
      t.createdAt && ['Started', ago(t.createdAt)],
      ['Finished', ago(f.finishedAt)],
      ['Transcript', bytes(t.sizeBytes)],
    ].filter(Boolean)
    // Archived in the harness's own app can only be undone there.
    const restorable = !t.archived
    card.innerHTML = `
      <div class="head">
        <canvas class="avatar" width="16" height="24"></canvas>
        <div style="min-width:0;flex:1">
          <b title="${esc(wasTitle(t))}">${t.villager ? `<span class="vname">${esc(t.villager)}</span> ` : ''}${esc(t.title)}</b>
          <span class="status"><span style="color:${color}">${esc(finishedWords(f.theme).glyph)}</span> ${esc(f.name)} · ${esc(f.workLabel)}</span>
        </div>
        <button class="btn" data-act="close" title="Close (Esc)" aria-label="Close">✕</button>
      </div>
      ${t.preview && t.preview !== t.title ? `<p class="preview">${esc(t.preview)}</p>` : ''}
      <ul class="meta">${meta.map(([k, v]) => `<li><span>${esc(k)}</span><span title="${esc(v)}">${esc(v)}</span></li>`).join('')}</ul>
      <div class="actions">
        <button class="btn primary" data-act="open" ${t.canOpen ? '' : 'disabled'}>${esc(openLabel(t, village.settings.openIn))}<kbd>↵</kbd></button>
        <button class="btn" data-act="transcript">Transcript<kbd>T</kbd></button>
        ${restorable ? '<button class="btn" data-act="restore" title="Bring the villager back">Restore</button>' : `<span class="note">Archived in ${esc(t.harnessName || 'Claude')}</span>`}
        ${postMortemButton(t)}
      </div>
      ${prList(t)}
      <div class="built"><h4>Built</h4>${builtSection()}</div>`
    const c = card.querySelector('canvas.avatar')
    const g = c.getContext('2d')
    g.drawImage(sprites.get(`flower.${f.kind}.2`, 0, themed({ color }, f.theme)), 3, 8)
  }

  /** *2 failing · Changes requested*, or '' when GitHub has said nothing. */
  function checksWords(pr) {
    const parts = []
    if (pr.checks === 'fail') parts.push(`${pr.failing || 1} failing`)
    else if (pr.checks === 'pending') parts.push('running')
    else if (pr.checks === 'pass') parts.push('passing')
    const review = { APPROVED: 'Approved', CHANGES_REQUESTED: 'Changes requested', REVIEW_REQUIRED: 'Review required' }[pr.reviewDecision]
    if (review) parts.push(review)
    return parts.join(' · ')
  }

  /** A pull request: what it was, who wrote it, and a way to it. Open ones are asking for you. */
  function fillPr(f) {
    const pr = f.pr
    const color = f.white ? P.petalWhite : PETALS[f.color % PETALS.length]
    const words = finishedWords(f.theme)
    const status = f.open
      ? `<span style="color:${P.glitter}">✦</span> ${pr.draft ? 'Draft PR' : 'Open PR'} #${pr.number} · waiting to merge`
      : `<span style="color:${color}">${esc(words.glyph)}</span> ${esc(f.name)} · ${esc(f.workLabel)} · PR #${pr.number}`
    const meta = [
      ['Repo', f.slug],
      pr.author && ['Author', pr.author],
      pr.branch && ['Branch', pr.branch],
      f.open ? ['Opened', ago(pr.createdAt)] : ['Merged', ago(pr.mergedAt)],
      f.open && checksWords(pr) && ['Checks', checksWords(pr)],
      ['Changes', `+${pr.additions} −${pr.deletions}`],
      ['Labels', pr.labels.length ? pr.labels.join(', ') : `none (white ${words.one})`],
    ].filter(Boolean)
    // An open PR can be handed to a free villager on its repo to review, or to a new recruit.
    const free = f.open ? village.idleVillagers(f.project) : []
    if (!free.some((t) => t.id === handTo)) handTo = free[0]?.id || ''
    const who = free.length > 1
      ? `<label class="hand-to">Send to <select data-f="to">${free.map((t) => `<option value="${esc(t.id)}" ${t.id === handTo ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label>`
      : ''
    const review = f.open
      ? `<button class="btn" data-act="sendPr" title="${free.length ? 'Hand this PR to a villager already on this repo to review' : 'Nobody here is free'}" ${free.length ? '' : 'disabled'}>Send</button><button class="btn" data-act="recruitPr" title="Start a new session on this repo to review this PR">Recruit</button>`
      : ''
    card.innerHTML = `
      <div class="head">
        <canvas class="avatar" width="16" height="24"></canvas>
        <div style="min-width:0;flex:1">
          <b title="${esc(pr.title)}">${esc(pr.title)}</b>
          <span class="status">${status}</span>
        </div>
        <button class="btn" data-act="close" title="Close (Esc)" aria-label="Close">✕</button>
      </div>
      <ul class="meta">${meta.map(([k, v]) => `<li><span>${esc(k)}</span><span title="${esc(v)}">${esc(v)}</span></li>`).join('')}</ul>
      ${who}
      <div class="actions">
        <button class="btn primary" data-act="openPr" ${pr.url ? '' : 'disabled'}>Open PR<kbd>↵</kbd></button>
        ${review}
        ${f.threadId ? `<button class="btn" data-act="transcript" data-id="${esc(f.threadId)}">Transcript</button><button class="btn" data-act="openThread" data-id="${esc(f.threadId)}">Open thread</button>` : ''}
      </div>`
    const g = card.querySelector('canvas.avatar').getContext('2d')
    g.drawImage(sprites.get(`flower.${f.kind}.${f.open ? 1 : 2}`, 0, themed({ color }, f.theme)), 3, 8)
  }

  /**
   * A notice board: the repo's open issues, newest first, each one a job to hand out. Send gives it
   * to a villager already on the repo; Recruit starts a new one with the issue as its first prompt.
   */
  function fillBoard(b) {
    const n = b.issues.length
    const free = b.candidates
    const labels = filterLabel(b.filter) && !b.labels.includes(filterLabel(b.filter)) ? [...b.labels, filterLabel(b.filter)] : b.labels
    const pick = (value, text) => `<option value="${esc(value)}" ${value === b.filter ? 'selected' : ''}>${esc(text)}</option>`
    const filter = b.total > 1 || b.filter
      ? `<label class="hand-to">Show <select data-f="boardFilter">
          ${pick('', 'All')}
          ${pick(FILTER_MINE, b.viewer ? `Assigned to me (${b.viewer})` : 'Assigned to me')}
          ${pick(FILTER_UNASSIGNED, 'Unassigned')}
          ${labels.map((l) => pick(labelFilter(l), `Label: ${l}`)).join('')}
        </select></label>`
      : ''
    if (!free.some((t) => t.id === handTo)) handTo = free[0]?.id || ''
    const who = free.length > 1
      ? `<label class="hand-to">Send to <select data-f="to">${free.map((t) => `<option value="${esc(t.id)}" ${t.id === handTo ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label>`
      : free.length === 1
        ? `<p class="note">Send goes to “${esc(free[0].title)}”.</p>`
        : `<p class="note">Nobody on ${esc(b.project)} is free right now. Recruit a villager to take one on.</p>`
    const sendTitle = free.length ? 'Hand this issue to a villager already on this repo' : 'Nobody here is free'
    const row = (i) => {
      const sub = [i.author && `by ${i.author}`, `opened ${ago(i.createdAt)}`, i.labels.length && i.labels.join(', '), i.assignees.length && `→ ${i.assignees.join(', ')}`, i.takenBy && `taken by ${i.takenBy}`].filter(Boolean)
      return `<li class="issue">
        <div class="line"><span class="num">#${i.number}</span> <span class="title" title="${esc(i.title)}">${esc(i.title)}</span></div>
        <div class="sub" title="${esc(sub.join(' · '))}">${esc(sub.join(' · '))}</div>
        <div class="acts">
          <button class="btn" data-act="openIssue" data-issue="${esc(i.id)}" ${i.url ? '' : 'disabled'}>Open</button>
          <button class="btn" data-act="sendIssue" data-issue="${esc(i.id)}" title="${i.takenBy ? `Already with ${esc(i.takenBy)}. Recruit another pair of hands instead` : sendTitle}" ${free.length && !i.takenBy ? '' : 'disabled'}>Send</button>
          <button class="btn" data-act="recruit" data-issue="${esc(i.id)}" title="Start a new session on this repo with the issue as its first prompt">Recruit</button>
        </div>
      </li>`
    }
    card.innerHTML = `
      <div class="head">
        <canvas class="avatar" width="16" height="24"></canvas>
        <div style="min-width:0;flex:1">
          <b title="${esc(b.slug)}">${esc(b.project)}</b>
          <span class="status"><span style="color:${P.pinLight}">⚑</span> ${n} open issue${n === 1 ? '' : 's'}${b.filter ? ` of ${b.total}` : ''}</span>
        </div>
        <button class="btn" data-act="close" title="Close (Esc)" aria-label="Close">✕</button>
      </div>
      ${filter}
      ${who}
      ${n ? '' : `<p class="note">${b.filter === FILTER_MINE && !b.viewer ? 'GitHub hasn’t said who you are yet.' : 'No issue matches this filter.'}</p>`}
      <ul class="issues">${b.issues.slice(0, issuesShown).map(row).join('')}</ul>
      ${n > issuesShown
        ? `<button class="btn link" data-act="moreIssues">Load ${Math.min(ISSUE_CARD_STEP, n - issuesShown)} more · ${n - issuesShown} left</button>`
        : n > ISSUE_CARD_MAX ? `<button class="btn link" data-act="issuesPage">All ${n} on GitHub</button>` : ''}`
    const g = card.querySelector('canvas.avatar').getContext('2d')
    g.drawImage(sprites.get(`static.board.${Math.min(6, n)}`), 0, 1)
  }

  function drawAvatar(v) {
    const c = card.querySelector('canvas.avatar')
    if (!c || !v) return
    const g = c.getContext('2d')
    g.clearRect(0, 0, c.width, c.height)
    g.drawImage(sprites.get('villager.idle.s', 0, { look: v.look }), 0, 0)
  }

  /**
   * Fill the card, keeping the keyboard's place in it while it is still about the same thing. On
   * another one it starts over: a second Enter must not archive whoever was selected next.
   */
  const refill = (id, draw) => (id === shownId ? keepFocus(card, draw) : draw())

  return {
    /** Open the selected villager's group picker, for the G key. False when there is none to open. */
    pickGroup() {
      const pick = !card.hidden && card.querySelector('select[data-f="group"]')
      if (!pick) return false
      pick.focus()
      try {
        pick.showPicker()
      } catch {
        // Not every browser can open a select from a key; focused, the arrow keys still pick.
      }
      return true
    },

    /** Content: called when the selection or the scan changes. */
    update() {
      // Picking something else keeps what was typed; staying put leaves the box alone while you type.
      if (renaming && (renaming !== village.selected || village.focused)) endRename(true)
      else if (renaming) return
      if (grouping && (grouping !== village.selected || village.focused)) endGroup(true)
      else if (grouping) return
      // Inside a building the room's own panel says everything the card would, in more room.
      if (village.focused) {
        card.hidden = true
        shownId = null
        return
      }
      const id = village.selected
      const bd = id && village.board(id)
      if (bd) {
        const key = `board|${bd.filter}|${bd.total}|${bd.viewer}|${bd.labels.join()}|${bd.issues.map((i) => `${i.number}:${i.updatedAt}:${i.takenBy}`).join()}|${bd.candidates.map((t) => `${t.id}:${t.title}`).join()}`
        if (id !== shownId || key !== shownKey) {
          if (id !== shownId) issuesShown = ISSUE_CARD_MAX
          refill(id, () => fillBoard(bd))
          shownId = id
          shownKey = key
        }
        card.hidden = false
        return
      }
      const f = id && village.flower(id)
      if (f?.pr) {
        const key = `pr|${f.open}|${f.pr.title}|${f.pr.labels.join()}|${checksWords(f.pr)}|${f.theme}|${village.idleVillagers(f.project).map((t) => `${t.id}:${t.title}`).join()}`
        if (id !== shownId || key !== shownKey) {
          refill(id, () => fillPr(f))
          shownId = id
          shownKey = key
        }
        card.hidden = false
        return
      }
      const t = id && village.thread(id)
      if (!t) {
        card.hidden = true
        shownId = null
        return
      }
      ensureBuilt(t)
      const flower = village.isFinished(id) ? village.flower(id) : null
      const key = `${flower ? `f:${flower.theme}` : t.status}|${t.unread}|${t.needsInput || ''}|${t.needsInputText || ''}|${t.title}|${t.lastActivityAt}|${t.canOpen}|${village.settings.openIn}|${village.settings.taskIn}|${JSON.stringify(village.customTasks(t.project))}|${JSON.stringify(village.customTasks('*'))}|${t.group?.id || ''}|${JSON.stringify(village.groupsOf(t.project))}|${JSON.stringify(village.threadPrs(t))}|${village.spotlightOf(id)}|${timeLeft(village.spotlightOf(id))}|${JSON.stringify(village.spotlightMarker(id))}|${village.spotlightPicked(id)}|${Boolean(village.postMortemOf(id))}`
      // A group picker held open is left open: a poll redrawing the card under it would shut it.
      if (id === shownId && key !== shownKey && card.querySelector('select[data-f="group"]:focus, select[data-f="spotlight"]:focus, select[data-f="marker"]:focus, textarea.reply:focus') && Boolean(t.running || t.needsInput) === replyBusy) return
      if (id !== shownId || key !== shownKey) {
        if (id !== shownId) tasksOpen = false
        if (flower) refill(id, () => fillFinished(t, flower))
        else {
          refill(id, () => fill(t))
          drawAvatar(village.world.villager(id))
        }
        shownId = id
        shownKey = key
      }
      card.hidden = false
    },

    /**
     * Position: called every frame. Right of a villager, flipping left rather than under the
     * sidebar; above a flower, so the card never covers the garden it is about.
     */
    place(screen, sidebarLeft, mobile, above = false, leftBound = 0) {
      if (card.hidden || !screen) return
      const w = card.offsetWidth
      const h = card.offsetHeight
      if (mobile) {
        card.style.transform = `translate(12px, ${window.innerHeight - h - 12 - (window.innerHeight * 0.45)}px)`
        return
      }
      if (above) {
        const x = Math.max(leftBound + 12, Math.min(screen.x - w / 2, sidebarLeft - w - 12))
        let y = screen.y - h - GAP * 2
        if (y < 12) y = screen.y + GAP // no room above: go below instead
        card.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
        return
      }
      let x = screen.x + GAP
      if (x + w > sidebarLeft - 12) x = screen.x - GAP - w
      if (x < leftBound + 12) x = screen.x + GAP // don't slide under the transcript panel
      x = Math.max(leftBound + 12, Math.min(x, sidebarLeft - w - 12))
      const y = Math.max(12, Math.min(screen.y - h / 2, window.innerHeight - h - 12))
      card.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
    },
  }
}
