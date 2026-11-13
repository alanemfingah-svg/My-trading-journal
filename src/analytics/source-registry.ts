import type { ChartSourceSpec } from "./map-source-chart";

export type { ChartSourceSpec };

export const SOURCE_CHARTS: readonly ChartSourceSpec[] = [
  {
    "id": "e0d32844-b64c-822d-aca6-08f51284e2fd",
    "name": "Cumulative",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "line",
    "filters": [
      {
        "id": "6a2dc885-cbf0-4550-abed-c5369814c8d2",
        "filter": {
          "filter": {
            "value": {
              "type": "is_group",
              "value": "In progress"
            },
            "operator": "status_is_not"
          },
          "property": "G;>P"
        }
      },
      {
        "id": "20abf80a-8604-41f9-87aa-986296fa7c64",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "aa2c10ec-0c36-4828-91da-e27b2084d4f1",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": true,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "33832844-b64c-83aa-8791-8850f4eda57e",
    "name": "Daily",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "6a2dc885-cbf0-4550-abed-c5369814c8d2",
        "filter": {
          "filter": {
            "value": {
              "type": "is_group",
              "value": "In progress"
            },
            "operator": "status_is_not"
          },
          "property": "G;>P"
        }
      },
      {
        "id": "20abf80a-8604-41f9-87aa-986296fa7c64",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "aa2c10ec-0c36-4828-91da-e27b2084d4f1",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "46032844-b64c-82cc-a325-8856b0358bd1",
    "name": "Weekly",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "c046e216-46ac-4027-88fa-6e90db7eec57",
        "filter": {
          "filter": {
            "value": [
              {
                "type": "is_option",
                "value": "Open"
              }
            ],
            "operator": "status_is_not"
          },
          "property": "G;>P"
        }
      },
      {
        "id": "18676d04-4078-4358-86b2-4f9f08948428",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "c41ccf65-87cb-4917-811f-369d1bae7787",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "53e32844-b64c-8329-bc8d-08abf4b33160",
    "name": "Monthly",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "edb783ff-2bb1-453d-a677-9399dbed7ff2",
        "filter": {
          "filter": {
            "value": [
              {
                "type": "is_option",
                "value": "Open"
              }
            ],
            "operator": "status_is_not"
          },
          "property": "G;>P"
        }
      },
      {
        "id": "c54a5b87-9b31-4cba-ba6c-d224bfe9726e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "e8135751-c7c5-449e-9161-205765710643",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "04d32844-b64c-83ea-a532-8854b8702c25",
    "name": "R/R",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "line",
    "filters": [
      {
        "id": "c046e216-46ac-4027-88fa-6e90db7eec57",
        "filter": {
          "filter": {
            "value": [
              {
                "type": "is_option",
                "value": "Open"
              }
            ],
            "operator": "status_is_not"
          },
          "property": "G;>P"
        }
      },
      {
        "id": "18676d04-4078-4358-86b2-4f9f08948428",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "c41ccf65-87cb-4917-811f-369d1bae7787",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "MB>A",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "db232844-b64c-833c-8d69-083193ada62c",
    "name": "Accounts",
    "database": "Accounts",
    "collectionId": "3f532844-b64c-8360-8457-078c86896fbc",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "=mCk",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "2d832844-b64c-8276-a900-08fd61c1d8a7",
    "name": "Models",
    "database": "Models",
    "collectionId": "a0b32844-b64c-82f1-862e-079eaaae97ea",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "Nia|",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "ae832844-b64c-8379-aec5-88faa31d932d",
    "name": "Instruments",
    "database": "Symbols",
    "collectionId": "cb932844-b64c-83a2-9ae5-87aa4f204257",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "XFGK",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "06932844-b64c-83c8-ae15-88338b2ca507",
    "name": "Type of Trade",
    "database": "Types of Trades",
    "collectionId": "c1332844-b64c-839c-bb3e-078af1de2437",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "oJb\\",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "00432844-b64c-820b-b40d-8861da4f509f",
    "name": "Sessions",
    "database": "Market Sessions",
    "collectionId": "82b32844-b64c-8348-8f54-07554f4e4b82",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "vzDI",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "1e532844-b64c-8386-a5cd-08b05ef7b60c",
    "name": "Entry TF",
    "database": "Time Frames",
    "collectionId": "43732844-b64c-8397-af0b-0788c4106852",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "jfRI",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "da532844-b64c-8379-a80a-080ca8a0099e",
    "name": "Confluences",
    "database": "Confluences",
    "collectionId": "2a832844-b64c-8346-9222-07db263cdc4e",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "h>[T",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "c0e32844-b64c-8263-b7ec-88613d7dac71",
    "name": "Key Levels",
    "database": "Key Levels",
    "collectionId": "18532844-b64c-83d4-8c4f-071b99d123d4",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "vzDI",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "bbf32844-b64c-83db-a1d6-8804a2a48f53",
    "name": "Entry Signal",
    "database": "Entry Signal",
    "collectionId": "dd132844-b64c-82bf-a07c-07e75ed68958",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "h>[T",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "08332844-b64c-8248-ba50-88b3cae5a7e9",
    "name": "Order Type",
    "database": "Trading Order Types",
    "collectionId": "5eb32844-b64c-835c-8643-8726933e231a",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "dRm}",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "c8232844-b64c-83a1-ad6f-08eb62b59b1a",
    "name": "SL Management",
    "database": "SL Management",
    "collectionId": "b5732844-b64c-83dc-8bae-07ecdf5c400a",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "vzDI",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "ccf32844-b64c-83f7-8a27-88a26b16b3da",
    "name": "TP Management",
    "database": "TP Management",
    "collectionId": "6da32844-b64c-8213-9424-879e3983aa30",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "vzDI",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "29932844-b64c-8370-ada9-08366c0e9a49",
    "name": "Market Conditions",
    "database": "Market Conditions",
    "collectionId": "f5d32844-b64c-83da-bb11-07b9e5228135",
    "sourceType": "column",
    "filters": [],
    "groupProperty": null,
    "measureProperty": "vzDI",
    "aggregator": null,
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula."
  },
  {
    "id": "d3a32844-b64c-8247-a56a-08c63cce62e5",
    "name": "Daily",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "line",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "MB>A",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "5f932844-b64c-83c1-a8ae-88c12576aba4",
    "name": "Weekly",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "line",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "MB>A",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "6f032844-b64c-8363-b393-88bc8900dbdd",
    "name": "Accounts",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "Dj<V",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "account",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "23b32844-b64c-8362-b7fc-8888a8ed7d32",
    "name": "Models",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "peir",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "model",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "07b32844-b64c-8399-850d-88e3dd206594",
    "name": "Instruments",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "paAz",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "symbol",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "0b432844-b64c-820e-9c00-084022c9b6de",
    "name": "Week Day",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "E=FZ",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "90a32844-b64c-8307-a8c3-88324c0d54c0",
    "name": "Hours",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "A:BQ",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "20232844-b64c-8208-aee0-8866f43d03ac",
    "name": "Type of Trade",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "jGck",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "trade-type",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "6dc32844-b64c-8218-8d6b-08980868ea3a",
    "name": "News Impact",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "BTWG",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "7bd32844-b64c-837a-9d25-08ab2a4fdfc7",
    "name": "Confluences",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "QzM=",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "c7832844-b64c-8388-a772-08bc3b577c93",
    "name": "Key Levels",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "PqI~",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "e9132844-b64c-830f-9ae0-88ce4bfcc8f8",
    "name": "Entry Signal",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "v}La",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "fef32844-b64c-832c-9fcc-88dc498eb062",
    "name": "Sessions",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "tN>j",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "session",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "aeb32844-b64c-82a8-b431-88c6e683a298",
    "name": "Entry TF",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "`}wz",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "timeframe",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "72d32844-b64c-8384-9dad-08c9b75690dc",
    "name": "Order Type",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "Tcs_",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "order-type",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "b3232844-b64c-8344-bbb9-88d7c24d71cf",
    "name": "Market Conditions",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "`snr",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "a5332844-b64c-8338-b4ab-0806ac7e81e0",
    "name": "SL Management",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "mufL",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "4f632844-b64c-8317-90fb-88b4a4a78e75",
    "name": "TP Management",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "f9b637bd-4bbf-49f0-80d3-07414fbaac12",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "5f9785ae-f864-4377-8bd3-f3b6d357963b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "PQkl",
    "measureProperty": "jmBO",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "b8932844-b64c-8284-8af8-88b9318a99b0",
    "name": "Positon",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "Byrj",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "position",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "1a732844-b64c-8230-a4f9-084dfd46eabc",
    "name": "Accounts",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "Dj<V",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "account",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "b8932844-b64c-83b1-8e98-88a51de76c31",
    "name": "Models",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "peir",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "model",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "dec32844-b64c-8264-83f2-08a1ca04de16",
    "name": "Instruments",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "paAz",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "symbol",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "add32844-b64c-8367-a57f-8875b772e115",
    "name": "Week Day",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "E=FZ",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "1ae32844-b64c-83c7-9d56-88f175ee0625",
    "name": "Hours",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "A:BQ",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "4d732844-b64c-8288-aa2a-885212e8733f",
    "name": "Type of Trade",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "jGck",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "trade-type",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "7e432844-b64c-83a2-ba38-081493af13ed",
    "name": "News Impact",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "BTWG",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "19b32844-b64c-8212-b9ff-08d0ffb1fb89",
    "name": "Sessions",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "tN>j",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "session",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "73132844-b64c-8219-b349-0863d11e3b20",
    "name": "Entry TF",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "`}wz",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "timeframe",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "c2232844-b64c-8350-a8b6-8869501b2198",
    "name": "Confluences",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "QzM=",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "61b32844-b64c-82a4-858d-0850559a125f",
    "name": "Key Levels",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "PqI~",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "b1632844-b64c-820c-8645-08b161a9ce6f",
    "name": "Entry Signal",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "v}La",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "cbc32844-b64c-8348-ac7f-8852f72ef07c",
    "name": "Order Type",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "Tcs_",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "order-type",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "81232844-b64c-8202-96a4-08f9d805a42b",
    "name": "Market Conditions",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "75c73354-caa9-4dc4-9ee9-d12acae0904e",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "d2980d09-5ae7-4712-a129-700ea5a00929",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "`snr",
    "measureProperty": null,
    "aggregator": "count",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "dca32844-b64c-839a-9f84-0848ebc28798",
    "name": "Accounts",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [],
    "groupProperty": "Dj<V",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "account",
    "localMeasure": "net",
    "renderer": "bar",
    "status": "renderable",
    "reason": "Local net by account. Net PnL is Gross PnL minus Fees when both operands exist. Source type is donut. Signed values are drawn as bars so a loss stays visible."
  },
  {
    "id": "15d32844-b64c-82f9-af1f-08911c647d19",
    "name": "Models",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [],
    "groupProperty": "peir",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "model",
    "localMeasure": "net",
    "renderer": "bar",
    "status": "renderable",
    "reason": "Local net by model. Net PnL is Gross PnL minus Fees when both operands exist. Source type is donut. Signed values are drawn as bars so a loss stays visible."
  },
  {
    "id": "49532844-b64c-83de-90b3-88ecfe31abe3",
    "name": "Cumulative P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "line",
    "filters": [
      {
        "id": "7ff293ff-f402-4c8b-a84a-704879e03d57",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "840cd90f-b2c1-466c-8baa-e0ba0a7bcd7b",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": true,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "39232844-b64c-83e9-bdd6-086b94e20f6a",
    "name": "Daily P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "3ff28e8f-e608-40b6-85c7-6ee22e4e7ef6",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "7365af46-68e4-4b65-9f14-92998b850909",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "2ea32844-b64c-8261-a060-88f5873bf534",
    "name": "Weekly P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "3ff28e8f-e608-40b6-85c7-6ee22e4e7ef6",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "7365af46-68e4-4b65-9f14-92998b850909",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "56d32844-b64c-83ba-86e9-08520c3083d6",
    "name": "Monthly P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "3ff28e8f-e608-40b6-85c7-6ee22e4e7ef6",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "7365af46-68e4-4b65-9f14-92998b850909",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "n]~]",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": "Dj<V",
    "cumulative": false,
    "localGroup": "day",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "45632844-b64c-833d-b92c-083224df34b9",
    "name": "Position P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "donut",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "Byrj",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "position",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "4b932844-b64c-83b8-ad5b-88d5cdb299e1",
    "name": "Account P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "Dj<V",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "account",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "d9632844-b64c-83d5-9bac-080f0774f7b9",
    "name": "Model P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "peir",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "model",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "73332844-b64c-828d-86f2-883634ac438d",
    "name": "Instruments P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "paAz",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "symbol",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "40d32844-b64c-8293-a18d-08cd89b10e68",
    "name": "Week Day P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "E=FZ",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "70732844-b64c-8362-8079-08b7041fffd4",
    "name": "Hours P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "A:BQ",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "a6c32844-b64c-8354-838d-88c5563b61a6",
    "name": "Type of Trade P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "jGck",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "trade-type",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "21032844-b64c-832c-925f-88a606495ff0",
    "name": "Entry-TF P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "`}wz",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "timeframe",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "e0d32844-b64c-8325-9cd0-08c8631474a7",
    "name": "Session P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "tN>j",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "session",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "62a32844-b64c-82b8-9487-8821f34a81c5",
    "name": "Confluences P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "QzM=",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "c8932844-b64c-828d-b77e-88ef3020f009",
    "name": "Key Levels P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "PqI~",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "c9032844-b64c-8275-9d70-08988e6961eb",
    "name": "Entry-Signal P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "v}La",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "c9f32844-b64c-83c5-9710-089d2d36f518",
    "name": "News-Impact P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "BTWG",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "54b32844-b64c-837c-a6e8-0872740b347f",
    "name": "Order-Type P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "Tcs_",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "order-type",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "fd632844-b64c-831d-b195-086322ade0b4",
    "name": "Market Conditions P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "`snr",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "3b132844-b64c-8361-906e-88e088394693",
    "name": "SL Management P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "mufL",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "84432844-b64c-8375-92a8-08ce12f880d8",
    "name": "TP Management P/L",
    "database": "Trades",
    "collectionId": "ae732844-b64c-83ac-bc3d-877f1583856a",
    "sourceType": "column",
    "filters": [
      {
        "id": "589ad821-9a10-4a1d-a0dc-9b0e75ee77f2",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "Dj<V"
        }
      },
      {
        "id": "81cf380f-8689-47bf-a331-68c3b87be474",
        "filter": {
          "filter": {
            "value": {
              "type": "exact"
            },
            "operator": "relation_contains"
          },
          "property": "peir"
        }
      }
    ],
    "groupProperty": "PQkl",
    "measureProperty": "}u<f",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "none",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "The source filters are preserved. They include a relation or status operator without a verified target, so they are not applied and the chart is not drawn as a different population."
  },
  {
    "id": "69532844-b64c-8248-a57b-083f6130b2b6",
    "name": "Total Balance",
    "database": "FinanceTracker / Accounts",
    "collectionId": "1dd32844-b64c-8332-b29b-87b796bcd2a5",
    "sourceType": "donut",
    "filters": [],
    "groupProperty": "title",
    "measureProperty": "RJAH",
    "aggregator": "sum",
    "stackProperty": null,
    "cumulative": false,
    "localGroup": "title",
    "localMeasure": "none",
    "renderer": "none",
    "status": "unavailable",
    "reason": "Current Balance (RJAH) belongs to Finance Tracker. The dollar format is display only, and no currency is stored, so the sum is not drawn."
  }
];
