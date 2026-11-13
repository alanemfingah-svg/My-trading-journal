# Relations

Twenty-three Trades relations are mapped. Limit 1 uses a nullable foreign key. Unlimited relations use the existing junction, including junctions owned by the other collection. The trade id is `target_id` on those tables. Duplicate links are rejected. Target rows are not deleted when a trade changes. Market Direction, Trading Plan, and the unresolved psychology collection are not selectable.
