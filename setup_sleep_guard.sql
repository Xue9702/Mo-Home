-- 熬夜管束（sleep guard）状态表 —— 2026-12-26 雪定
-- 在 Supabase SQL Editor 里执行一次（幂等，可重复执行）

CREATE TABLE IF NOT EXISTS public.sleep_guard_state (
  id int PRIMARY KEY,
  night text,                       -- 哪一晚（以傍晚日期为 key：12-27 凌晨 2 点 → 2026-12-26）
  active boolean NOT NULL DEFAULT false,
  rounds int NOT NULL DEFAULT 0,
  started_at timestamptz,
  last_wake_at timestamptz,
  next_wake_at timestamptz,
  stopped_at timestamptz,
  stop_reason text,                 -- goodnight / mo_stop / auto_5
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.sleep_guard_state (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.sleep_guard_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS sleep_guard_state_allow_all ON public.sleep_guard_state;
CREATE POLICY sleep_guard_state_allow_all ON public.sleep_guard_state
  FOR ALL USING (true) WITH CHECK (true);

GRANT ALL ON public.sleep_guard_state TO anon, authenticated;
