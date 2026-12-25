from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from app.services.transcription import Transcriber, get_transcriber

router = APIRouter(prefix="/api/captions", tags=["captions"])

MAX_CLIP_BYTES = 5 * 1024 *1024 


@router.post("")
async def transcribe_clip(
    audio: UploadFile = File(...),
    transcriber: Transcriber = Depends(get_transcriber),
):
    if not audio.content_type.startswith("audio/"): 
        raise HTTPException(status_code=415, detail="Only audios files are accepted")

    data = await audio.read()
    if not data: 
        raise HTTPException(status_code=400, detail="The audio clip empty")
    if len(data) > MAX_CLIP_BYTES:
        raise HTTPException(status_code=413, detail="The audio clip is too large")
    
    try:
        text = transcriber.transcribe(data, audio.filename or "clip.webm")
    except Exception as err:
        print("Transcription error:", repr(err))
        raise HTTPException(status_code=502, detail="Transcription service failed. Try again.")
    return {"text": text}