--
-- PostgreSQL database dump
--

\restrict h2koFiHfyLoBetffAThGnMldeL6foydXznt9KZM0gdBKGiw434d6VYdv2iQHYIs

-- Dumped from database version 16.13 (Debian 16.13-1.pgdg13+1)
-- Dumped by pg_dump version 16.13 (Debian 16.13-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: phase08_block_anchors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase08_block_anchors (
    chain_id integer NOT NULL,
    block_number bigint NOT NULL,
    block_hash character(66) NOT NULL,
    parent_hash character(66) NOT NULL,
    captured_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase08_block_anchors_block_hash_check CHECK ((block_hash ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase08_block_anchors_block_number_check CHECK ((block_number >= 0)),
    CONSTRAINT phase08_block_anchors_chain_id_check CHECK ((chain_id > 0)),
    CONSTRAINT phase08_block_anchors_parent_hash_check CHECK ((parent_hash ~ '^0x[0-9a-f]{64}$'::text))
);


ALTER TABLE public.phase08_block_anchors OWNER TO postgres;

--
-- Name: phase08_indexer_cursor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase08_indexer_cursor (
    chain_id integer NOT NULL,
    last_finalized_block bigint NOT NULL,
    last_processed_block bigint NOT NULL,
    last_processed_log_index integer NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase08_cursor_finalized_not_after_processed CHECK ((last_finalized_block <= last_processed_block)),
    CONSTRAINT phase08_indexer_cursor_chain_id_check CHECK ((chain_id > 0)),
    CONSTRAINT phase08_indexer_cursor_last_finalized_block_check CHECK ((last_finalized_block >= 0)),
    CONSTRAINT phase08_indexer_cursor_last_processed_block_check CHECK ((last_processed_block >= 0)),
    CONSTRAINT phase08_indexer_cursor_last_processed_log_index_check CHECK ((last_processed_log_index >= '-1'::integer))
);


ALTER TABLE public.phase08_indexer_cursor OWNER TO postgres;

--
-- Name: phase08_indexer_metadata; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase08_indexer_metadata (
    key text NOT NULL,
    value text NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase08_metadata_authority_check CHECK (((key <> 'authority'::text) OR (value = 'non_canonical_indexer_mirror'::text)))
);


ALTER TABLE public.phase08_indexer_metadata OWNER TO postgres;

--
-- Name: phase08_reorg_repairs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase08_reorg_repairs (
    chain_id integer NOT NULL,
    safe_block_number bigint NOT NULL,
    reason text NOT NULL,
    dropped_record_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    repaired_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase08_reorg_repairs_chain_id_check CHECK ((chain_id > 0)),
    CONSTRAINT phase08_reorg_repairs_dropped_record_ids_check CHECK ((jsonb_typeof(dropped_record_ids) = 'array'::text)),
    CONSTRAINT phase08_reorg_repairs_reason_check CHECK ((length(TRIM(BOTH FROM reason)) > 0)),
    CONSTRAINT phase08_reorg_repairs_safe_block_number_check CHECK ((safe_block_number >= 0))
);


ALTER TABLE public.phase08_reorg_repairs OWNER TO postgres;

--
-- Name: phase08_schema_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase08_schema_migrations (
    migration_id text NOT NULL,
    applied_at timestamp with time zone DEFAULT now() NOT NULL,
    checksum_sha256 text NOT NULL,
    CONSTRAINT phase08_schema_migrations_checksum_sha256_check CHECK ((checksum_sha256 ~~ 'sha256:%'::text))
);


ALTER TABLE public.phase08_schema_migrations OWNER TO postgres;

--
-- Name: phase08_verified_records; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase08_verified_records (
    chain_id integer NOT NULL,
    record_id text NOT NULL,
    record_type text NOT NULL,
    status text NOT NULL,
    manifest_hash text NOT NULL,
    content_uri text NOT NULL,
    schema_version text NOT NULL,
    ruleset_version text NOT NULL,
    supersedes_record_id text,
    verified_at timestamp with time zone NOT NULL,
    source_block_number bigint NOT NULL,
    source_log_index integer NOT NULL,
    source_transaction_hash character(66) NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase08_verified_records_chain_id_check CHECK ((chain_id > 0)),
    CONSTRAINT phase08_verified_records_manifest_hash_check CHECK ((manifest_hash ~~ 'sha256:%'::text)),
    CONSTRAINT phase08_verified_records_source_block_number_check CHECK ((source_block_number >= 0)),
    CONSTRAINT phase08_verified_records_source_log_index_check CHECK ((source_log_index >= 0)),
    CONSTRAINT phase08_verified_records_source_transaction_hash_check CHECK ((source_transaction_hash ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase08_verified_records_status_check CHECK ((status = ANY (ARRAY['PENDING'::text, 'ACTIVE'::text, 'PAUSED'::text, 'DEPRECATED'::text, 'SUPERSEDED'::text, 'REJECTED'::text])))
);


ALTER TABLE public.phase08_verified_records OWNER TO postgres;

--
-- Name: phase21_economy_balances; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase21_economy_balances (
    chain_id integer NOT NULL,
    account character(42) NOT NULL,
    asset_id character(66) NOT NULL,
    balance numeric(78,0) NOT NULL,
    last_settlement_id character(66) NOT NULL,
    last_reason_hash character(66) NOT NULL,
    source_block_number bigint NOT NULL,
    source_log_index integer NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase21_economy_balances_account_check CHECK ((account ~ '^0x[0-9a-f]{40}$'::text)),
    CONSTRAINT phase21_economy_balances_asset_id_check CHECK ((asset_id ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_economy_balances_balance_check CHECK ((balance >= (0)::numeric)),
    CONSTRAINT phase21_economy_balances_chain_id_check CHECK ((chain_id > 0)),
    CONSTRAINT phase21_economy_balances_last_reason_hash_check CHECK ((last_reason_hash ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_economy_balances_last_settlement_id_check CHECK ((last_settlement_id ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_economy_balances_source_block_number_check CHECK ((source_block_number >= 0)),
    CONSTRAINT phase21_economy_balances_source_log_index_check CHECK ((source_log_index >= 0))
);


ALTER TABLE public.phase21_economy_balances OWNER TO postgres;

--
-- Name: phase21_settlement_indexer_metadata; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase21_settlement_indexer_metadata (
    key text NOT NULL,
    value text NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase21_settlement_metadata_authority_check CHECK (((key <> 'authority'::text) OR (value = 'non_canonical_settlement_indexer_mirror'::text)))
);


ALTER TABLE public.phase21_settlement_indexer_metadata OWNER TO postgres;

--
-- Name: phase21_settlement_records; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase21_settlement_records (
    chain_id integer NOT NULL,
    settlement_id character(66) NOT NULL,
    session_id character(66) NOT NULL,
    settlement_kind text NOT NULL,
    validator character(42) NOT NULL,
    final_balance_root character(66) NOT NULL,
    participant_count integer NOT NULL,
    balance_delta_count integer NOT NULL,
    status text NOT NULL,
    source_block_number bigint NOT NULL,
    source_log_index integer NOT NULL,
    source_transaction_hash character(66) NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase21_settlement_records_balance_delta_count_check CHECK ((balance_delta_count >= 0)),
    CONSTRAINT phase21_settlement_records_chain_id_check CHECK ((chain_id > 0)),
    CONSTRAINT phase21_settlement_records_final_balance_root_check CHECK ((final_balance_root ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_settlement_records_participant_count_check CHECK ((participant_count >= 0)),
    CONSTRAINT phase21_settlement_records_session_id_check CHECK ((session_id ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_settlement_records_settlement_id_check CHECK ((settlement_id ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_settlement_records_settlement_kind_check CHECK ((length(TRIM(BOTH FROM settlement_kind)) > 0)),
    CONSTRAINT phase21_settlement_records_source_block_number_check CHECK ((source_block_number >= 0)),
    CONSTRAINT phase21_settlement_records_source_log_index_check CHECK ((source_log_index >= 0)),
    CONSTRAINT phase21_settlement_records_source_transaction_hash_check CHECK ((source_transaction_hash ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_settlement_records_status_check CHECK ((status = ANY (ARRAY['RECORDED'::text, 'REORG_REMOVED'::text]))),
    CONSTRAINT phase21_settlement_records_validator_check CHECK ((validator ~ '^0x[0-9a-f]{40}$'::text))
);


ALTER TABLE public.phase21_settlement_records OWNER TO postgres;

--
-- Name: phase21_settlement_schema_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase21_settlement_schema_migrations (
    migration_id text NOT NULL,
    applied_at timestamp with time zone DEFAULT now() NOT NULL,
    checksum_sha256 text NOT NULL,
    CONSTRAINT phase21_settlement_schema_migrations_checksum_sha256_check CHECK ((checksum_sha256 ~~ 'sha256:%'::text))
);


ALTER TABLE public.phase21_settlement_schema_migrations OWNER TO postgres;

--
-- Name: phase21_title_records; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phase21_title_records (
    chain_id integer NOT NULL,
    title_id character(66) NOT NULL,
    title_kind text NOT NULL,
    definition_id character(66) NOT NULL,
    location_id character(66) NOT NULL,
    owner character(42) NOT NULL,
    manifest_hash character(66) NOT NULL,
    transferable boolean NOT NULL,
    at_risk boolean NOT NULL,
    active boolean NOT NULL,
    created_at_chain numeric(78,0) NOT NULL,
    updated_at_chain numeric(78,0) NOT NULL,
    last_event_kind text NOT NULL,
    last_settlement_id character(66),
    source_block_number bigint NOT NULL,
    source_log_index integer NOT NULL,
    source_transaction_hash character(66) NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT phase21_title_records_chain_id_check CHECK ((chain_id > 0)),
    CONSTRAINT phase21_title_records_created_at_chain_check CHECK ((created_at_chain >= (0)::numeric)),
    CONSTRAINT phase21_title_records_definition_id_check CHECK ((definition_id ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_title_records_last_event_kind_check CHECK ((last_event_kind = ANY (ARRAY['TITLE_CREATED'::text, 'TITLE_TRANSFERRED'::text, 'TITLE_SETTLEMENT_TRANSFERRED'::text, 'TITLE_RISK_STATUS_CHANGED'::text, 'TITLE_LOCATION_UPDATED'::text]))),
    CONSTRAINT phase21_title_records_last_settlement_id_check CHECK (((last_settlement_id IS NULL) OR (last_settlement_id ~ '^0x[0-9a-f]{64}$'::text))),
    CONSTRAINT phase21_title_records_location_id_check CHECK ((location_id ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_title_records_manifest_hash_check CHECK ((manifest_hash ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_title_records_owner_check CHECK ((owner ~ '^0x[0-9a-f]{40}$'::text)),
    CONSTRAINT phase21_title_records_source_block_number_check CHECK ((source_block_number >= 0)),
    CONSTRAINT phase21_title_records_source_log_index_check CHECK ((source_log_index >= 0)),
    CONSTRAINT phase21_title_records_source_transaction_hash_check CHECK ((source_transaction_hash ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_title_records_title_id_check CHECK ((title_id ~ '^0x[0-9a-f]{64}$'::text)),
    CONSTRAINT phase21_title_records_title_kind_check CHECK ((length(TRIM(BOTH FROM title_kind)) > 0)),
    CONSTRAINT phase21_title_records_updated_at_chain_check CHECK ((updated_at_chain >= (0)::numeric))
);


ALTER TABLE public.phase21_title_records OWNER TO postgres;

--
-- Data for Name: phase08_block_anchors; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: phase08_indexer_cursor; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase08_indexer_cursor VALUES (84532, 12345666, 12345678, 0, '2026-06-04 19:35:58.044867+00');


--
-- Data for Name: phase08_indexer_metadata; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase08_indexer_metadata VALUES ('schema_version', 'phase08.postgres.v1', '2026-06-04 19:35:57.989269+00');
INSERT INTO public.phase08_indexer_metadata VALUES ('authority', 'non_canonical_indexer_mirror', '2026-06-04 19:35:58.044867+00');


--
-- Data for Name: phase08_reorg_repairs; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: phase08_schema_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase08_schema_migrations VALUES ('20260524_phase08_verified_indexer_postgres', '2026-06-04 19:35:57.989269+00', 'sha256:c08d8f5b8ce62d12ea46632cffadd60543be490397bf45d14ac0f1cb558da608');


--
-- Data for Name: phase08_verified_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase08_verified_records VALUES (84532, 'phase21-indexer-database-dry-run-canon', 'Region', 'ACTIVE', 'sha256:8888888888888888888888888888888888888888888888888888888888888888', 'cid://dev/region', 'phase08.sync.v1', 'phase08-dev-rules', NULL, '2026-05-31 00:00:00+00', 12345678, 0, '0x8888888888888888888888888888888888888888888888888888888888888888', '2026-06-04 19:35:58.044867+00');


--
-- Data for Name: phase21_economy_balances; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase21_economy_balances VALUES (84532, '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee', '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff', 100, '0x9999999999999999999999999999999999999999999999999999999999999999', '0x1111111111111111111111111111111111111111111111111111111111111111', 12345678, 2, '2026-06-04 19:35:58.106643+00');


--
-- Data for Name: phase21_settlement_indexer_metadata; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase21_settlement_indexer_metadata VALUES ('schema_version', 'phase21.settlement.postgres.v1', '2026-06-04 19:35:58.053734+00');
INSERT INTO public.phase21_settlement_indexer_metadata VALUES ('authority', 'non_canonical_settlement_indexer_mirror', '2026-06-04 19:35:58.106643+00');
INSERT INTO public.phase21_settlement_indexer_metadata VALUES ('title_authority', 'non_canonical_title_indexer_mirror', '2026-06-04 19:35:58.114393+00');


--
-- Data for Name: phase21_settlement_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase21_settlement_records VALUES (84532, '0x9999999999999999999999999999999999999999999999999999999999999999', '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'LootablePvp', '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb', '0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc', 2, 1, 'RECORDED', 12345678, 1, '0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd', '2026-06-04 19:35:58.106643+00');


--
-- Data for Name: phase21_settlement_schema_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase21_settlement_schema_migrations VALUES ('20260531_phase21_settlement_indexer_postgres', '2026-06-04 19:35:58.053734+00', 'sha256:7b6615a79126240d422b3f61d3f43f427276a51cf01a1c9154b696bc05611740');


--
-- Data for Name: phase21_title_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.phase21_title_records VALUES (84532, '0x2222222222222222222222222222222222222222222222222222222222222222', 'LandDeed', '0x3333333333333333333333333333333333333333333333333333333333333333', '0x4444444444444444444444444444444444444444444444444444444444444444', '0x5555555555555555555555555555555555555555', '0x6666666666666666666666666666666666666666666666666666666666666666', true, false, true, 1700000000, 1700000100, 'TITLE_SETTLEMENT_TRANSFERRED', '0x9999999999999999999999999999999999999999999999999999999999999999', 12345678, 3, '0x7777777777777777777777777777777777777777777777777777777777777777', '2026-06-04 19:35:58.114393+00');


--
-- Name: phase08_block_anchors phase08_block_anchors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase08_block_anchors
    ADD CONSTRAINT phase08_block_anchors_pkey PRIMARY KEY (chain_id, block_number);


--
-- Name: phase08_indexer_cursor phase08_indexer_cursor_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase08_indexer_cursor
    ADD CONSTRAINT phase08_indexer_cursor_pkey PRIMARY KEY (chain_id);


--
-- Name: phase08_indexer_metadata phase08_indexer_metadata_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase08_indexer_metadata
    ADD CONSTRAINT phase08_indexer_metadata_pkey PRIMARY KEY (key);


--
-- Name: phase08_reorg_repairs phase08_reorg_repairs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase08_reorg_repairs
    ADD CONSTRAINT phase08_reorg_repairs_pkey PRIMARY KEY (chain_id, repaired_at);


--
-- Name: phase08_schema_migrations phase08_schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase08_schema_migrations
    ADD CONSTRAINT phase08_schema_migrations_pkey PRIMARY KEY (migration_id);


--
-- Name: phase08_verified_records phase08_verified_records_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase08_verified_records
    ADD CONSTRAINT phase08_verified_records_pkey PRIMARY KEY (chain_id, record_id);


--
-- Name: phase21_economy_balances phase21_economy_balances_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase21_economy_balances
    ADD CONSTRAINT phase21_economy_balances_pkey PRIMARY KEY (chain_id, account, asset_id);


--
-- Name: phase21_settlement_indexer_metadata phase21_settlement_indexer_metadata_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase21_settlement_indexer_metadata
    ADD CONSTRAINT phase21_settlement_indexer_metadata_pkey PRIMARY KEY (key);


--
-- Name: phase21_settlement_records phase21_settlement_records_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase21_settlement_records
    ADD CONSTRAINT phase21_settlement_records_pkey PRIMARY KEY (chain_id, settlement_id);


--
-- Name: phase21_settlement_schema_migrations phase21_settlement_schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase21_settlement_schema_migrations
    ADD CONSTRAINT phase21_settlement_schema_migrations_pkey PRIMARY KEY (migration_id);


--
-- Name: phase21_title_records phase21_title_records_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phase21_title_records
    ADD CONSTRAINT phase21_title_records_pkey PRIMARY KEY (chain_id, title_id);


--
-- Name: phase08_reorg_repairs_chain_order_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX phase08_reorg_repairs_chain_order_idx ON public.phase08_reorg_repairs USING btree (chain_id, safe_block_number, repaired_at);


--
-- Name: phase08_verified_records_active_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX phase08_verified_records_active_idx ON public.phase08_verified_records USING btree (chain_id, record_type, record_id) WHERE (status = 'ACTIVE'::text);


--
-- Name: phase08_verified_records_source_order_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX phase08_verified_records_source_order_idx ON public.phase08_verified_records USING btree (chain_id, source_block_number, source_log_index);


--
-- Name: phase21_economy_balances_settlement_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX phase21_economy_balances_settlement_idx ON public.phase21_economy_balances USING btree (chain_id, last_settlement_id);


--
-- Name: phase21_settlement_records_session_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX phase21_settlement_records_session_idx ON public.phase21_settlement_records USING btree (chain_id, session_id) WHERE (status = 'RECORDED'::text);


--
-- Name: phase21_settlement_records_source_order_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX phase21_settlement_records_source_order_idx ON public.phase21_settlement_records USING btree (chain_id, source_block_number, source_log_index);


--
-- Name: phase21_title_records_owner_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX phase21_title_records_owner_idx ON public.phase21_title_records USING btree (chain_id, owner);


--
-- Name: phase21_title_records_settlement_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX phase21_title_records_settlement_idx ON public.phase21_title_records USING btree (chain_id, last_settlement_id) WHERE (last_settlement_id IS NOT NULL);


--
-- Name: phase21_title_records_source_order_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX phase21_title_records_source_order_idx ON public.phase21_title_records USING btree (chain_id, source_block_number, source_log_index);


--
-- PostgreSQL database dump complete
--

\unrestrict h2koFiHfyLoBetffAThGnMldeL6foydXznt9KZM0gdBKGiw434d6VYdv2iQHYIs

