import { AnimatePresence, motion } from 'framer-motion'
import { useSite } from '../store.js'
// A short message. It stands in the bottom bar of a laptop and in the top bar of a phone, so it never covers a button or a text.
// A project page and the full resume have buttons at the top, so there it is always at the bottom
export default function Note() {
  const t = useSite((s) => s.note), page = useSite((s) => s.resume || s.quick || s.page >= 0)
  return <div role="status" className={`pointer-events-none fixed inset-x-0 bottom-4 z-[90] grid justify-items-center px-4 ${page ? '' : 'tall:top-2 tall:bottom-auto low:top-1 low:bottom-auto'}`}><AnimatePresence>{t && <motion.p key={t} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="col-start-1 row-start-1 bg-[#141414] px-5 py-2.5 text-[16px] font-[600] text-white shadow-xl tall:max-[599px]:max-w-[calc(100vw-200px)] tall:max-[599px]:px-3 tall:max-[599px]:py-2 tall:max-[599px]:text-center tall:max-[599px]:text-[14px] tall:max-[599px]:leading-tight low:py-2 low:text-[14px]">{t}</motion.p>}</AnimatePresence></div>
}
