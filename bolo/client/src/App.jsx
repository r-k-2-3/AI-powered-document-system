// One simple page for uploading a document, viewing its summary, and asking questions.
import { useEffect, useRef, useState } from "react";
import { askQuestion, getAnswerAudio, transcribeAudio, uploadDocument } from "./api.js";
import useRecorder from "./useRecorder.js";

export default function App() {
  const [file, setFile] = useState(null);
  const [documentInfo, setDocumentInfo] = useState(null);
  const [question, setQuestion] = useState("");
  const [questionLanguage, setQuestionLanguage] = useState("");
  const [answer, setAnswer] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loadingAsk, setLoadingAsk] = useState(false);
  const [loadingMic, setLoadingMic] = useState(false);
  const [error, setError] = useState("");
  const { isRecording, startRecording, stopRecording } = useRecorder();
  const audioRef = useRef(null);

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  // Upload the chosen file and show its summary when it is ready.
  async function handleUpload(event) {
    event.preventDefault();
    if (!file) return setError("Choose a PDF or image to get started.");
    setError(""); 
    setLoadingUpload(true); 
    setDocumentInfo(null); 
    setAnswer("");
    try { setDocumentInfo(await uploadDocument(file)); }
    catch (err) { setError(err.message); }
    finally { setLoadingUpload(false); }
  }

  // Ask the backend and prepare audio for the answer.
  async function handleAsk(event, questionOverride = question) {
    event.preventDefault();
    if (!documentInfo) return setError("Upload a document before asking a question.");
    if (!questionOverride.trim()) return setError("Type or speak a question first.");
    setError(""); setLoadingAsk(true); setAnswer("");
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl("");
    try {
      const result = await askQuestion(questionOverride.trim());
      setAnswer(result.answer);
      const audio = await getAnswerAudio(result.answer, questionLanguage || documentInfo.language);
      if (audio?.size) {
        const nextUrl = URL.createObjectURL(audio);
        setAudioUrl(nextUrl);
        window.setTimeout(() => audioRef.current?.play().catch(() => {}), 0);
      }
    } catch (err) { setError(err.message); }
    finally { setLoadingAsk(false); }
  }

  // Start recording, or stop and transcribe the current recording.
  async function handleMicrophone() {
    setError("");
    if (!isRecording) {
      try { await startRecording(); }
      catch (err) { setError(err.message || "Please allow microphone access and try again."); }
      return;
    }
    setLoadingMic(true);
    try {
      const recording = await stopRecording();
      if (!recording) return;
      const result = await transcribeAudio(recording);
      setQuestion(result.text);
      if (result.language) setQuestionLanguage(result.language);
      if (result.text) await handleAsk({ preventDefault() {} }, result.text);
    } catch (err) { setError(err.message || "We could not understand that recording."); }
    finally { setLoadingMic(false); }
  }

  // Play Sarvam audio, or use browser speech in mock mode.
  function playAnswer() {
    if (audioUrl) { audioRef.current?.play(); return; }
    if (answer && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(answer));
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Bolo home"><span className="brand-mark">ब</span> bolo</a>
        <span className="top-note"><span className="status-dot" /> Your private document space</span>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR DOCUMENT, IN CONVERSATION</div>
        <h1>Keep the details.<br /><em>Lose the searching.</em></h1>
        <p>Drop in a document and ask it anything. Bolo finds the important bits, so you can get on with your day.</p>
      </section>

      {error && <div className="error-banner" role="alert"><span aria-hidden="true">!</span>{error}<button onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}

      <div className="workspace">
        <section className="card upload-card" aria-labelledby="upload-heading">
          <div className="section-heading"><span className="section-number">01</span><div><h2 id="upload-heading">Bring in a document</h2><p>Give Bolo something to read.</p></div></div>
          <form onSubmit={handleUpload}>
            <label className={`dropzone ${file ? "has-file" : ""}`} htmlFor="document-file" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const dropped = event.dataTransfer.files?.[0]; if (dropped) setFile(dropped); }}>
              <input id="document-file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp,image/tiff" onChange={(event) => setFile(event.target.files?.[0] || null)} />
              <span className="upload-icon" aria-hidden="true">↥</span>
              <span className="drop-title">{file ? file.name : "Choose a file or drop it here"}</span>
              <span className="drop-hint">PDF, JPG, PNG or TIFF · up to 20 MB</span>
            </label>
            <button className="button button-dark full-button" type="submit" disabled={loadingUpload || !file}>
              {loadingUpload ? <><span className="spinner" /> Reading your document...</> : "Read my document"}
              {!loadingUpload && <span aria-hidden="true">↗</span>}
            </button>
          </form>
          {documentInfo && <div className="success-note"><span>✓</span> Document ready to explore</div>}
        </section>

        <section className={`card summary-card ${documentInfo ? "is-ready" : ""}`} aria-labelledby="summary-heading">
          <div className="section-heading"><span className="section-number">02</span><div><h2 id="summary-heading">The short version</h2><p>A clear overview, at a glance.</p></div></div>
          {documentInfo ? <>
            <p className="summary-text">{documentInfo.summary}</p>
            <div className="facts-heading">KEY DETAILS <span>{documentInfo.keyFacts?.length || 0}</span></div>
            <div className="facts-list">{documentInfo.keyFacts?.length ? documentInfo.keyFacts.map((fact, index) => <div className="fact-row" key={`${fact.label}-${index}`}><span>{fact.label}</span><strong>{fact.value}</strong></div>) : <p className="muted">No key details were returned.</p>}</div>
          </> : <div className="empty-state"><span className="empty-spark">✳</span><p>Your summary will show up here once Bolo has read a document.</p></div>}
        </section>

        <section className={`card ask-card ${documentInfo ? "is-ready" : ""}`} aria-labelledby="ask-heading">
          <div className="section-heading"><span className="section-number">03</span><div><h2 id="ask-heading">Ask away</h2><p>Type it out or just say it.</p></div></div>
          <form className="ask-form" onSubmit={handleAsk}>
            <label className="sr-only" htmlFor="question">Your question</label>
            <textarea id="question" value={question} onChange={(event) => { setQuestion(event.target.value); setQuestionLanguage(""); }} placeholder="What would you like to know?" disabled={!documentInfo || loadingAsk} rows="3" />
            <div className="ask-controls">
              <button className={`mic-button ${isRecording ? "recording" : ""}`} type="button" onClick={handleMicrophone} disabled={!documentInfo || loadingAsk || loadingMic} aria-label={isRecording ? "Stop recording" : "Record a question"} title={isRecording ? "Stop recording" : "Record a question"}>
                {loadingMic ? <span className="spinner" /> : isRecording ? "■" : "♩"}
                <span>{loadingMic ? "Listening..." : isRecording ? "Stop recording" : "Ask by voice"}</span>
              </button>
              <button className="button button-dark ask-button" type="submit" disabled={!documentInfo || loadingAsk || loadingMic}>{loadingAsk ? <><span className="spinner" /> Thinking...</> : <>Ask Bolo <span aria-hidden="true">↗</span></>}</button>
            </div>
          </form>
          <div className="answer-box" aria-live="polite">
            <div className="answer-label">BOLO SAYS <span className={answer ? "answer-dot active" : "answer-dot"} /></div>
            {answer ? <><p className="answer-text">{answer}</p><div className="audio-controls">
              {audioUrl && <audio ref={audioRef} controls src={audioUrl}>Your browser cannot play this audio.</audio>}
              <button className="play-button" type="button" onClick={playAnswer} aria-label="Play answer aloud">▶ <span>Play answer</span></button>
            </div></> : <p className="answer-placeholder">{documentInfo ? "Your answer will appear here." : "Add a document first to start a conversation."}</p>}
          </div>
        </section>
      </div>
      <footer><span>Made for the things worth keeping.</span><span>One document at a time <span className="footer-star">✳</span></span></footer>
    </main>
  );
}
