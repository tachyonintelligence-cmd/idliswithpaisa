import './brand.css'

// Pure CSS: the gap in the chevron opens onto the page, then the loader hides itself. It never blocks scrolling or clicks.
export default function Loader() {
  return (
    <div className="tx" aria-hidden="true">
      <div className="loader">
        <div className="ld ld-top"><svg viewBox="0 0 144 218"><polygon points="0,0 68,0 125,100 57,100" /></svg></div>
        <div className="ld ld-bot"><svg viewBox="0 0 144 218"><polygon points="76,118 144,118 87,218 19,218" /></svg></div>
        <span className="ld-n" />
        <span className="ld-w"><i>Hello</i><i lang="kn">ನಮಸ್ಕಾರ</i><i lang="hi">नमस्ते</i><i lang="ta">வணக்கம்</i></span>
      </div>
    </div>
  )
}
