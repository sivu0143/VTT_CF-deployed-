using vtt from '../db/schema';

service VoiceToTextService {
  entity Transcriptions as projection on vtt.Transcriptions;
}