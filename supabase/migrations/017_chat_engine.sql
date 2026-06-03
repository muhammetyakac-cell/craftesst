-- Migration: 017_chat_engine.sql
-- Description: Fix job visibility for professionals and add chat engine.

-- 1. Fix Job Visibility
-- Allows professionals to see jobs they have proposed to or unlocked contact for.
CREATE POLICY "Professionals can view jobs they proposed to"
  ON job_requests FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM proposals 
      WHERE job_request_id = job_requests.id 
      AND professional_id IN (
        SELECT id FROM professionals WHERE user_id = auth.uid()
      )
    )
  );

-- 2. Chat Engine Tables
CREATE TABLE chat_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_request_id UUID REFERENCES job_requests(id) ON DELETE CASCADE NOT NULL,
  customer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  professional_id UUID REFERENCES professionals(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(job_request_id, professional_id)
);

ALTER TABLE chat_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view their chat rooms"
  ON chat_rooms FOR SELECT
  USING (
    auth.uid() = customer_id OR 
    auth.uid() IN (SELECT user_id FROM professionals WHERE id = professional_id)
  );

CREATE POLICY "Participants can create chat rooms"
  ON chat_rooms FOR INSERT
  WITH CHECK (
    auth.uid() = customer_id OR 
    auth.uid() IN (SELECT user_id FROM professionals WHERE id = professional_id)
  );

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID REFERENCES chat_rooms(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message_text TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view messages"
  ON chat_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM chat_rooms 
      WHERE id = chat_messages.room_id AND (
        customer_id = auth.uid() OR 
        professional_id IN (SELECT id FROM professionals WHERE user_id = auth.uid())
      )
    )
  );

CREATE POLICY "Participants can send messages"
  ON chat_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM chat_rooms 
      WHERE id = chat_messages.room_id AND (
        customer_id = auth.uid() OR 
        professional_id IN (SELECT id FROM professionals WHERE user_id = auth.uid())
      )
    )
    AND auth.uid() = sender_id
  );

-- 3. Add to Realtime Publication
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
  END IF;
END $$;
