extends RefCounted

const EVENT_ID := "ekur_nexus_attunement"
const DORMANT := "dormant"
const SIGNAL_RECORDED := "signal_recorded"
const ATTUNED := "attuned"
const STAGES := [DORMANT, SIGNAL_RECORDED, ATTUNED]

const RECORD_SIGNAL := "record_signal"
const ATTUNE := "attune"
const TO_SUMMIT := "travel_to_summit"
const TO_QUAYS := "travel_to_quays"
const TO_ILTARA := "travel_to_iltara"
const FILE_ILTARA_REGISTER := "file_iltara_register"
const WARNING := "The Summit is hostile territory. The nexus delivers the party to the Summit temple, where you can return through the paired relay."
