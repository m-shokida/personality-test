import Intro from '../components/Intro'
import { useStartExamination } from '../focus'
import { pages } from '../seo'
import { useDocumentTitle } from '../useDocumentTitle'

/** The top page. Starting (with the resume question, if needed) is handled by the layout. */
export default function TopPage() {
  useDocumentTitle(pages.home.title)
  return <Intro onStart={useStartExamination()} />
}
