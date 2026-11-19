export const configurationManifest = [
  {
    "table": "trading_accounts",
    "sourceName": "Accounts",
    "collectionId": "3f532844-b64c-8360-8457-078c86896fbc",
    "fields": [
      {
        "column": "goal",
        "label": "Goal",
        "kind": "decimal",
        "options": null,
        "required": false
      },
      {
        "column": "withdrawal_amount",
        "label": "Withdrawal Amount",
        "kind": "decimal",
        "options": null,
        "required": false
      },
      {
        "column": "deposit_amount",
        "label": "Deposit Amount",
        "kind": "decimal",
        "options": null,
        "required": false
      },
      {
        "column": "type",
        "label": "Type",
        "kind": "select",
        "options": [
          "Live",
          "Evaluation",
          "Backtest",
          "Challange"
        ],
        "required": false
      },
      {
        "column": "account",
        "label": "account",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "initial_balance",
        "label": "Initial capital",
        "kind": "decimal",
        "options": null,
        "required": false
      },
      {
        "column": "currency",
        "label": "Currency",
        "kind": "text",
        "options": null,
        "required": false
      },
      {
        "column": "provider_id",
        "label": "Provider",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "account_provider",
        "options": null,
        "required": false
      }
    ]
  },
  {
    "table": "account_provider",
    "sourceName": "Account providers",
    "collectionId": null,
    "fields": [
      {
        "column": "name",
        "label": "Provider",
        "kind": "title",
        "options": null,
        "required": false
      }
    ]
  },
  {
    "table": "symbols",
    "sourceName": "Symbols",
    "collectionId": "cb932844-b64c-83a2-9ae5-87aa4f204257",
    "fields": [
      {
        "column": "market",
        "label": "Market",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "markets",
        "required": false
      },
      {
        "column": "name",
        "label": "Name",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "symbols__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "symbols__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "time_frames",
    "sourceName": "Time Frames",
    "collectionId": "43732844-b64c-8397-af0b-0788c4106852",
    "fields": [
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "timeframe",
        "label": "TimeFrame",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "time_frames__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "time_frames__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "models",
    "sourceName": "Models",
    "collectionId": "a0b32844-b64c-82f1-862e-079eaaae97ea",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "status",
        "label": "Status",
        "kind": "status",
        "options": [
          "Paused",
          "In Testing",
          "Active"
        ],
        "required": false
      },
      {
        "column": "filter_by_date",
        "label": "Filter by Date",
        "kind": "date",
        "options": null,
        "required": false
      },
      {
        "column": "show_metrics",
        "label": "Show Metrics",
        "kind": "checkbox",
        "options": null,
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "models__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "models__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "confluences",
    "sourceName": "Confluences",
    "collectionId": "2a832844-b64c-8346-9222-07db263cdc4e",
    "fields": [
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "name",
        "label": "Name",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "confluences__live_trades",
        "label": "Live Trades",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "confluences__live_trades",
        "targetTable": "trades",
        "required": false
      },
      {
        "column": "confluences__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "confluences__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "entry_signal",
    "sourceName": "Entry Signal",
    "collectionId": "dd132844-b64c-82bf-a07c-07e75ed68958",
    "fields": [
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "name",
        "label": "Name",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "entry_signal__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "entry_signal__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "trading_order_types",
    "sourceName": "Trading Order Types",
    "collectionId": "5eb32844-b64c-835c-8643-8726933e231a",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "type",
        "label": "Type",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "trading_order_types__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "trading_order_types__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "types_of_trades",
    "sourceName": "Types of Trades",
    "collectionId": "c1332844-b64c-839c-bb3e-078af1de2437",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "trade_type",
        "label": "Trade Type",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "types_of_trades__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "types_of_trades__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "market_sessions",
    "sourceName": "Market Sessions",
    "collectionId": "82b32844-b64c-8348-8f54-07554f4e4b82",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "session",
        "label": "Session",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "market_sessions__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "market_sessions__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "key_levels",
    "sourceName": "Key Levels",
    "collectionId": "18532844-b64c-83d4-8c4f-071b99d123d4",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "key_level",
        "label": "Key Level",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "key_levels__live_trades",
        "label": "Live Trades",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "key_levels__live_trades",
        "targetTable": "trades",
        "required": false
      },
      {
        "column": "key_levels__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "key_levels__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "setup_grade",
    "sourceName": "Setup Grade",
    "collectionId": "54e32844-b64c-83e2-85e8-87b11b9c86fe",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "setup_grade",
        "label": "Setup Grade",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "setup_grade__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "setup_grade__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "market_conditions",
    "sourceName": "Market Conditions",
    "collectionId": "f5d32844-b64c-83da-bb11-07b9e5228135",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "condition",
        "label": "Condition",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "market_conditions__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "market_conditions__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "sl_management",
    "sourceName": "SL Management",
    "collectionId": "b5732844-b64c-83dc-8bae-07ecdf5c400a",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "sl",
        "label": "SL",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "sl_management__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "sl_management__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "tp_management",
    "sourceName": "TP Management",
    "collectionId": "6da32844-b64c-8213-9424-879e3983aa30",
    "fields": [
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "tp",
        "label": "TP",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "tp_management__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "tp_management__setting",
        "targetTable": "system_setting",
        "required": false
      },
      {
        "column": "tp_management__live_trades",
        "label": "Live Trades",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "tp_management__live_trades",
        "targetTable": "trades",
        "required": false
      }
    ]
  },
  {
    "table": "news_impact",
    "sourceName": "News Impact",
    "collectionId": "9bb32844-b64c-8390-80d1-87e029b14b20",
    "fields": [
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "level",
        "label": "Level",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "news_impact__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "news_impact__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "entry_performance",
    "sourceName": "Entry Performance",
    "collectionId": "e4f32844-b64c-83da-80e3-070e592f78a1",
    "fields": [
      {
        "column": "order_type",
        "label": "Order Type",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "trading_order_types",
        "required": false
      },
      {
        "column": "news_impact",
        "label": "News Impact",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "news_impact",
        "required": false
      },
      {
        "column": "symbol",
        "label": "Symbol",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "symbols",
        "required": false
      },
      {
        "column": "session",
        "label": "Session",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "market_sessions",
        "required": false
      },
      {
        "column": "entry_signal",
        "label": "Entry Signal",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "entry_signal",
        "required": false
      },
      {
        "column": "time_frame",
        "label": "Time Frame",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "time_frames",
        "required": false
      },
      {
        "column": "bais",
        "label": "Bais",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "bias",
        "required": false
      },
      {
        "column": "custom_date",
        "label": "Custom Date",
        "kind": "date",
        "options": null,
        "required": false
      },
      {
        "column": "position",
        "label": "Position",
        "kind": "select",
        "options": [
          "Sell",
          "Buy"
        ],
        "required": false
      },
      {
        "column": "s_l_pips_x",
        "label": "( S/L PIPS ) <= X",
        "kind": "decimal",
        "options": null,
        "required": false
      },
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "entry",
        "label": "Entry",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "entry_performance__related_check_entries_don_t_change",
        "label": "Related check_entries (don't change)",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "entry_performance__related_check_entries_don_t_change",
        "targetTable": "entry_performance",
        "required": false
      },
      {
        "column": "entry_performance__sl_management",
        "label": "SL Management",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "entry_performance__sl_management",
        "targetTable": "sl_management",
        "required": false
      },
      {
        "column": "entry_performance__key_levels",
        "label": "Key Levels",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "entry_performance__key_levels",
        "targetTable": "key_levels",
        "required": false
      },
      {
        "column": "entry_performance__tp_management",
        "label": "TP Management",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "entry_performance__tp_management",
        "targetTable": "tp_management",
        "required": false
      },
      {
        "column": "entry_performance__market_conditions",
        "label": "Market Conditions",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "entry_performance__market_conditions",
        "targetTable": "market_conditions",
        "required": false
      },
      {
        "column": "entry_performance__confluences",
        "label": "Confluences",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "entry_performance__confluences",
        "targetTable": "confluences",
        "required": false
      },
      {
        "column": "entry_performance__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "entry_performance__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "markets",
    "sourceName": "Markets",
    "collectionId": "00532844-b64c-83a4-99f4-078bcee4616e",
    "fields": [
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "name",
        "label": "Name",
        "kind": "title",
        "options": null,
        "required": false
      },
      {
        "column": "markets__setting",
        "label": "Setting",
        "kind": "relation",
        "cardinality": "0..N",
        "junctionTable": "markets__setting",
        "targetTable": "system_setting",
        "required": false
      }
    ]
  },
  {
    "table": "entry_rules",
    "sourceName": "Entry Rules",
    "collectionId": "afb32844-b64c-8389-aab5-07e641148104",
    "fields": [
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "checkbox",
        "label": "Checkbox",
        "kind": "checkbox",
        "options": null,
        "required": false
      },
      {
        "column": "name",
        "label": "Name",
        "kind": "title",
        "options": null,
        "required": false
      }
    ]
  },
  {
    "table": "exit_rules",
    "sourceName": "Exit Rules",
    "collectionId": "8e332844-b64c-823b-a029-07307a805230",
    "fields": [
      {
        "column": "model",
        "label": "Model",
        "kind": "relation",
        "cardinality": "0..1",
        "targetTable": "models",
        "required": false
      },
      {
        "column": "check",
        "label": "Check",
        "kind": "checkbox",
        "options": null,
        "required": false
      },
      {
        "column": "name",
        "label": "Name",
        "kind": "title",
        "options": null,
        "required": false
      }
    ]
  }
] as const;
