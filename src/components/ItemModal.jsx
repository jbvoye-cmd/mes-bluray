import { useEffect, useMemo, useRef, useState } from 'react'
import { X, ImagePlus, Camera, Link2, Trash2, Check, Loader2, ImageOff, Film, Heart, ArrowRight } from 'lucide-react'
import Poster from './Poster'
import ConfirmDialog from './ConfirmDialog'
import { FORMATS, GENRES } from '../lib/formats'
import { todayISO, isValidISODate, formatDateLong } from '../lib/date'
import { compressFile, importFromUrl } from '../lib/image'

const field =
  'w-full rounded-xl bg-ink-900 px-4 text-neutral-100 ring-1 ring-white/10 transition placeholder:text-neutral-600 focus:ring-2 focus:ring-gold-400/70 focus:outline-none'

export default function ItemModal({ mode, item, currentSrc, defaultList, onSave, onDelete, onAcquire, onClose }) {
  const isEdit = mode === 'edit'
  const [title, setTitle] = useState(item?.title ?? '')
  const [year, setYear] = useState(item?.year ? String(item.year) : '')
  const [addedAt, setAddedAt] = useState(item?.addedAt ?? todayISO())
  const [format, setFormat] = useState(item?.format ?? 'bluray')
  const [note, setNote] = useState(item?.note ?? '')
  const [genre, setGenre] = useState(item?.genre ?? '')
  const [list, setList] = useState(item?.list ?? defaultList ?? 'collection')
  const [img, setImg] = useState({ kind: 'keep' })
  const [urlOpen, setUrlOpen] = useState(false)
  const [urlValue, setUrlValue] = useState('')
  const [imgBusy, setImgBusy] = useState(false)
  const [imgMsg, setImgMsg] = useState(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const galleryRef = useRef(null)
  const cameraRef = useRef(null)

  // Libère l'aperçu local quand il change / à la fermeture
  useEffect(() => () => img.preview && URL.revokeObjectURL(img.preview), [img])

  // Échap pour fermer + blocage du défilement de la page
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !confirmDelete && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = prev
    }
  }, [onClose, confirmDelete])

  const previewSrc = useMemo(() => {
    if (img.kind === 'blob') return img.preview
    if (img.kind === 'url') return img.url
    if (img.kind === 'remove') return null
    return currentSrc
  }, [img, currentSrc])

  const yearNum = year ? Number.parseInt(year, 10) : null
  const yearError = year && (!Number.isFinite(yearNum) || yearNum < 1888 || yearNum > 2100)
  const canSave = title.trim().length > 0 && !yearError && isValidISODate(addedAt) && !imgBusy && !saving

  async function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImgBusy(true)
    setImgMsg(null)
    try {
      const blob = await compressFile(file)
      setImg({ kind: 'blob', blob, preview: URL.createObjectURL(blob) })
      setImgMsg({ tone: 'ok', text: `Image optimisée · ${Math.max(1, Math.round(blob.size / 1024))} Ko` })
    } catch {
      setImgMsg({ tone: 'error', text: "Cette image n'a pas pu être lue." })
    } finally {
      setImgBusy(false)
    }
  }

  async function handleUrl(e) {
    e.preventDefault()
    if (!urlValue.trim()) return
    setImgBusy(true)
    setImgMsg(null)
    try {
      const res = await importFromUrl(urlValue)
      if (res.blob) {
        setImg({ kind: 'blob', blob: res.blob, preview: URL.createObjectURL(res.blob) })
        setImgMsg({ tone: 'ok', text: `Affiche copiée sur l'iPad · ${Math.max(1, Math.round(res.blob.size / 1024))} Ko` })
      } else {
        setImg({ kind: 'url', url: res.url })
        setImgMsg({ tone: 'warn', text: "Ce site bloque la copie : l'affiche sera chargée depuis son URL puis gardée en cache." })
      }
      setUrlOpen(false)
      setUrlValue('')
    } catch {
      setImgMsg({ tone: 'error', text: "Aucune image trouvée à cette adresse." })
    } finally {
      setImgBusy(false)
    }
  }

  async function submit(e) {
    e?.preventDefault()
    if (!canSave) return
    setSaving(true)
    const data = {
      ...(item?.id ? { id: item.id } : {}),
      title: title.trim(),
      year: yearNum,
      addedAt,
      format,
      note: note.trim(),
      genre,
      list,
    }
    let image
    if (img.kind === 'blob') image = img.blob
    else if (img.kind === 'url') { image = null; data.imageUrl = img.url }
    else if (img.kind === 'remove') { image = null; data.imageUrl = null }
    try {
      await onSave(data, image)
    } catch {
      setSaving(false)
    }
  }

  const hasImage = !!previewSrc
  const wish = list === 'wishlist'

  return (
    <div className="animate-fade-in fixed inset-0 z-[60] flex items-end justify-center bg-black/75 backdrop-blur-md sm:items-center sm:p-6" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? `Fiche de ${item.title}` : 'Ajouter un Blu-ray'}
        className="animate-pop-in relative flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-ink-850 shadow-[0_40px_120px_-20px_rgba(0,0,0,.9)] ring-1 ring-white/10 sm:rounded-3xl"
      >
        {/* En-tête */}
        <div className="flex items-center gap-3 border-b border-white/5 px-5 py-4 sm:px-6">
          <h2 className="font-title theme-title text-xl font-medium text-neutral-50 italic">
            {isEdit ? 'Fiche du Blu-ray' : 'Ajouter un Blu-ray'}
          </h2>
          <div className="ml-auto flex items-center gap-2">
            {!isEdit && (
              <div className="flex rounded-xl bg-ink-950 p-1 ring-1 ring-white/10">
                {[
                  ['collection', 'Ma Collection', Film],
                  ['wishlist', 'Ma Wishlist', Heart],
                ].map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setList(id)}
                    className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-semibold transition ${
                      list === id ? 'bg-ink-700 text-gold-300 shadow' : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <Icon className="size-4" />
                    <span className="hidden min-[420px]:inline">{label}</span>
                  </button>
                ))}
              </div>
            )}
            <button type="button" onClick={onClose} aria-label="Fermer" className="grid size-10 place-items-center rounded-full text-neutral-400 hover:bg-white/5 hover:text-neutral-100">
              <X className="size-5" />
            </button>
          </div>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto overscroll-contain p-5 sm:p-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8">
          {/* Colonne affiche */}
          <div className="flex flex-col gap-3">
            <div className="relative mx-auto aspect-[2/3] w-full max-w-[12rem] sm:max-w-[19rem] overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(0,0,0,.95)] ring-1 ring-white/10 md:max-w-none">
              <Poster src={previewSrc} title={title} year={yearNum} format={format} eager />
              {imgBusy && (
                <div className="animate-fade-in absolute inset-0 grid place-items-center bg-black/60 backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-2 text-sm text-neutral-200">
                    <Loader2 className="size-7 animate-spin text-gold-400" />
                    Optimisation de l'image…
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <ImgButton icon={ImagePlus} label="Galerie" onClick={() => galleryRef.current?.click()} disabled={imgBusy} />
              <ImgButton icon={Camera} label="Photo" onClick={() => cameraRef.current?.click()} disabled={imgBusy} />
              <ImgButton icon={Link2} label="URL" onClick={() => setUrlOpen((o) => !o)} active={urlOpen} disabled={imgBusy} />
            </div>
            <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />

            {urlOpen && (
              <div className="animate-rise flex gap-2">
                <input
                  type="url"
                  inputMode="url"
                  autoCapitalize="off"
                  autoCorrect="off"
                  placeholder="https://…/affiche.jpg"
                  value={urlValue}
                  onChange={(e) => setUrlValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleUrl(e)}
                  className={`${field} h-11 min-w-0 flex-1 text-[15px]`}
                />
                <button type="button" onClick={handleUrl} disabled={!urlValue.trim() || imgBusy} className="h-11 shrink-0 rounded-xl bg-white/10 px-4 font-semibold text-neutral-100 hover:bg-white/15 disabled:opacity-40">
                  Coller
                </button>
              </div>
            )}

            {imgMsg && (
              <p className={`text-[12.5px] leading-snug ${imgMsg.tone === 'error' ? 'text-red-400' : imgMsg.tone === 'warn' ? 'text-amber-300/90' : 'text-neutral-400'}`}>
                {imgMsg.text}
              </p>
            )}

            {hasImage && (
              <button type="button" onClick={() => { setImg({ kind: 'remove' }); setImgMsg(null) }} className="inline-flex items-center justify-center gap-1.5 self-center rounded-lg px-3 py-2 text-[13px] text-neutral-500 hover:text-neutral-200">
                <ImageOff className="size-4" />
                Retirer l'image (affiche typographique)
              </button>
            )}

            {isEdit && item.list === 'wishlist' && (
              <button
                type="button"
                onClick={() => onAcquire(item.id)}
                className="mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-gold-300 to-gold-500 font-semibold text-on-accent shadow-[0_10px_30px_-10px_var(--accent-glow)] transition active:scale-[0.98]"
              >
                <Check className="size-5" strokeWidth={2.5} />
                Acquis — passer dans ma collection
                <ArrowRight className="size-4" />
              </button>
            )}
          </div>

          {/* Colonne informations */}
          <div className="flex flex-col gap-5">
            <Field label="Titre du film" required>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Les Ombres de Minuit"
                maxLength={200}
                enterKeyHint="next"
                className={`${field} h-13 font-title text-[20px]! italic`}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Année de sortie" error={yearError ? 'Année invalide' : null}>
                <input
                  value={year}
                  onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  inputMode="numeric"
                  placeholder="2024"
                  className={`${field} h-12 tabular-nums`}
                />
              </Field>
              <Field label={wish ? "Date d'ajout à la wishlist" : "Date d'ajout"}>
                <input type="date" value={addedAt} onChange={(e) => setAddedAt(e.target.value)} className={`${field} h-12 appearance-none`} />
              </Field>
            </div>

            <Field label="Format" group>
              <div className="grid grid-cols-2 gap-2">
                {FORMATS.map((f) => {
                  const on = format === f.id
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormat(f.id)}
                      aria-pressed={on}
                      className={`flex h-12 items-center gap-2.5 rounded-xl px-3.5 text-left text-[14.5px] font-medium ring-1 transition active:scale-[0.98] ${
                        on ? 'bg-white/[0.07] text-neutral-50 ring-gold-400/70' : 'bg-ink-900 text-neutral-400 ring-white/10 hover:text-neutral-200'
                      }`}
                    >
                      <span className="size-2.5 shrink-0 rounded-full" style={{ background: f.color, boxShadow: on ? `0 0 10px ${f.color}` : 'none', opacity: on ? 1 : 0.55 }} />
                      <span className="truncate">{f.label}</span>
                    </button>
                  )
                })}
              </div>
            </Field>

            <Field label="Genre">
              <select value={genre} onChange={(e) => setGenre(e.target.value)} className={`${field} h-12 appearance-none`}>
                <option value="">Non classé</option>
                {GENRES.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
              </select>
            </Field>

            <Field label="Note personnelle" hint={`${note.length}/500`}>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder={wish ? 'Ex. prix cible 25 €, édition souhaitée…' : 'Ex. édition spéciale, acheté chez…, prix payé…'}
                className={`${field} resize-none py-3 leading-relaxed`}
              />
            </Field>

            {isEdit && (
              <p className="text-[12.5px] text-neutral-500">
                {item.list === 'wishlist' ? 'Dans la wishlist' : 'Dans la collection'} depuis le {formatDateLong(item.addedAt)}
              </p>
            )}
          </div>
        </div>

        {/* Pied */}
        <div className="flex items-center gap-2 border-t border-white/5 bg-ink-850/95 px-5 py-4 pb-[max(env(safe-area-inset-bottom),1rem)] sm:px-6 sm:pb-4">
          {isEdit && (
            <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex h-12 items-center gap-2 rounded-xl px-3.5 font-medium text-red-400/90 hover:bg-red-500/10">
              <Trash2 className="size-[18px]" />
              <span className="hidden sm:inline">Supprimer</span>
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={onClose} className="h-12 rounded-xl px-5 font-medium text-neutral-300 hover:bg-white/5">
              Annuler
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-gold-400 px-6 font-semibold text-on-accent transition hover:bg-gold-300 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? <Loader2 className="size-5 animate-spin" /> : <Check className="size-5" strokeWidth={2.5} />}
              {isEdit ? 'Enregistrer' : 'Ajouter'}
            </button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        open={confirmDelete}
        danger
        title="Supprimer ce titre ?"
        message={`« ${item?.title} » sera définitivement retiré de ${item?.list === 'wishlist' ? 'votre wishlist' : 'votre collection'}.`}
        confirmLabel="Supprimer"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => { setConfirmDelete(false); onDelete(item.id) }}
      />
    </div>
  )
}

function Field({ label, required, error, hint, group, children }) {
  const Tag = group ? 'div' : 'label'
  return (
    <Tag className="block" {...(group ? { role: 'group', 'aria-label': label } : {})}>
      <span className="mb-2 flex items-baseline justify-between text-[12px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">
        <span>
          {label}
          {required && <span className="ml-1 text-gold-400">*</span>}
        </span>
        {error ? <span className="tracking-normal text-red-400 normal-case">{error}</span> : hint ? <span className="font-normal tracking-normal normal-case">{hint}</span> : null}
      </span>
      {children}
    </Tag>
  )
}

function ImgButton({ icon: Icon, label, onClick, active, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-[12.5px] font-medium ring-1 transition active:scale-[0.97] disabled:opacity-40 ${
        active ? 'bg-white/10 text-neutral-50 ring-white/20' : 'bg-ink-900 text-neutral-300 ring-white/10 hover:bg-white/5'
      }`}
    >
      <Icon className="size-[18px]" />
      {label}
    </button>
  )
}
