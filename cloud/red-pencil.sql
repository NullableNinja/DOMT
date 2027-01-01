-- The export for tools/red-pencil.mjs. Run it in the Supabase SQL editor and save the single
-- cell it returns as red-pencil.json. It only reads, and every row is a total for a level.
select json_agg(t order by t.level, t.week, t.version) as levels from (
 select week, version, level, players, starts, wins, losses, tries_to_win, moves_left, moves_given, close_wins, bought_wins
 from private.level_stats where mode = 'journey' and week >= current_date - 120) as t;
