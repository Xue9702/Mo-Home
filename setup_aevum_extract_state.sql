-- Aevum 记忆提取游标表 —— 2026-12-28 雪要的「覆盖提取、不能漏」
-- 旧：内存 dialogueExtractCount 每 10 轮 + 只取当前 episode → 休眠重启归零 + 跨 episode 丢失
-- 新：DB 游标 last_raw_id。游标之后的所有 aevum_raw 都会按 episode 分组被提取（见 server.js maybeExtractAevumByCursor）
-- 在 Supabase SQL Editor 执行一次（幂等，可重复执行）

CREATE TABLE IF NOT EXISTS public.aevum_extract_state (
  id int PRIMARY KEY,
  last_raw_id bigint NOT NULL DEFAULT 0,
  last_extracted_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 回填起点：上次成功自动提取是 2026-12-20 15:37:36Z（记忆 #1947，episode 981）。
-- 游标设为那一刻之前的最后一条 raw id（=3059）→ 从 3060 起（12-20 15:40 之后）的 110 条都会重新提取。
INSERT INTO public.aevum_extract_state (id, last_raw_id)
SELECT 1, COALESCE((SELECT max(id) FROM public.aevum_raw WHERE created_at < '2026-12-20T15:37:36Z'), 0)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.aevum_extract_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS aevum_extract_state_allow_all ON public.aevum_extract_state;
CREATE POLICY aevum_extract_state_allow_all ON public.aevum_extract_state
  FOR ALL USING (true) WITH CHECK (true);

GRANT ALL ON public.aevum_extract_state TO anon, authenticated;
