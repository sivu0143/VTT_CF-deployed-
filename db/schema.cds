namespace vtt;

entity Transcriptions {
  key ID        : UUID;
  text          : LargeString;
  createdAt     : Timestamp @cds.on.insert: $now;
  durationSec   : Integer;
}