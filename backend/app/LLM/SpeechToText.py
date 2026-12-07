from faster_whisper import WhisperModel

class stt():
    def get_stt(self):
        model=WhisperModel("small",device="cpu",compute_type="int8")
        return