extends RefCounted

const REQUIRED_LEVEL := 10
const REPORT_XP := 1100

const UNSTARTED := "unstarted"
const BRIEFED := "briefed"
const NEXUS_MEASURED := "nexus_measured"
const OVERLOOK_MEASURED := "overlook_measured"
const REPORTED := "reported"
const STAGES := [UNSTARTED, BRIEFED, NEXUS_MEASURED, OVERLOOK_MEASURED, REPORTED]

const BEGIN := "begin_ekur_act_two"
const MEASURE_NEXUS := "measure_iltara_nexus"
const MEASURE_OVERLOOK := "measure_iltara_overlook"
const REPORT := "report_iltara_stray_signal"
