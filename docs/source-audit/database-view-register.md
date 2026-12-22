# Database view and chart register

250 collection views attached to the walked layout were stored. The extractor stopped at 250, so this is not a claim that no further view exists. Chart configuration below is the stored `chart_config`, with property ids replaced by property names when the name exists in a loaded schema.

## Priority charts

### Cumulative

```json
{
  "type": "line",
  "dataConfig": {
    "type": "groups_reducer",
    "groupBy": {
      "sort": {
        "type": "ascending"
      },
      "type": "date",
      "groupBy": "day",
      "property": "Entry / Exit Date",
      "propertyId": "n]~]",
      "hideEmptyGroups": true
    },
    "aggregationConfig": {
      "aggregation": {
        "property": "Net PnL",
        "propertyId": "}u<f",
        "aggregator": "sum"
      },
      "seriesFormat": {
        "displayType": "line"
      },
      "stackOptions": {
        "groupBy": {
          "sort": {
            "type": "ascending"
          },
          "type": "relation",
          "property": "Account",
          "propertyId": "Dj<V"
        }
      }
    }
  },
  "chartFormat": {
    "mainSort": "x-ascending",
    "colorTheme": "red",
    "hideLegend": false,
    "smoothLine": false,
    "axisGridLine": "none",
    "axisCumulative": true,
    "axisGroupStyle": "normal",
    "axisHideEmptyGroups": true
  }
}
```

### Daily

```json
{
  "type": "column",
  "dataConfig": {
    "type": "groups_reducer",
    "groupBy": {
      "sort": {
        "type": "ascending"
      },
      "type": "date",
      "groupBy": "day",
      "property": "Entry / Exit Date",
      "propertyId": "n]~]",
      "hideEmptyGroups": true
    },
    "aggregationConfig": {
      "aggregation": {
        "property": "Net PnL",
        "propertyId": "}u<f",
        "aggregator": "sum"
      },
      "seriesFormat": {
        "displayType": "column"
      },
      "stackOptions": {
        "groupBy": {
          "sort": {
            "type": "ascending"
          },
          "type": "relation",
          "property": "Account",
          "propertyId": "Dj<V"
        }
      }
    }
  },
  "chartFormat": {
    "mainSort": "x-ascending",
    "colorTheme": "red",
    "hideLegend": false,
    "smoothLine": false,
    "axisGridLine": "none",
    "axisCumulative": false,
    "axisGroupStyle": "normal",
    "weightColorValue": false,
    "axisHideEmptyGroups": true
  }
}
```

### Weekly

```json
{
  "type": "column",
  "dataConfig": {
    "type": "groups_reducer",
    "groupBy": {
      "sort": {
        "type": "ascending"
      },
      "type": "date",
      "groupBy": "week",
      "property": "Entry / Exit Date",
      "propertyId": "n]~]"
    },
    "aggregationConfig": {
      "aggregation": {
        "property": "Net PnL",
        "propertyId": "}u<f",
        "aggregator": "sum"
      },
      "seriesFormat": {
        "displayType": "column"
      }
    }
  },
  "chartFormat": {
    "mainSort": "x-ascending",
    "colorTheme": "red",
    "axisGridLine": "none",
    "axisShowDataLabels": true,
    "axisHideEmptyGroups": true
  }
}
```

### Monthly

```json
{
  "type": "column",
  "dataConfig": {
    "type": "groups_reducer",
    "groupBy": {
      "sort": {
        "type": "ascending"
      },
      "type": "date",
      "groupBy": "month",
      "property": "Entry / Exit Date",
      "propertyId": "n]~]",
      "hideEmptyGroups": true
    },
    "aggregationConfig": {
      "aggregation": {
        "property": "Net PnL",
        "propertyId": "}u<f",
        "aggregator": "sum"
      },
      "seriesFormat": {
        "displayType": "column"
      },
      "stackOptions": {
        "groupBy": {
          "sort": {
            "type": "ascending"
          },
          "type": "relation",
          "property": "Account",
          "propertyId": "Dj<V"
        }
      }
    }
  },
  "chartFormat": {
    "mainSort": "x-ascending",
    "colorTheme": "red",
    "axisGridLine": "none",
    "axisGroupStyle": "normal",
    "axisShowDataLabels": true,
    "axisHideEmptyGroups": true
  }
}
```

### R/R

```json
{
  "type": "line",
  "dataConfig": {
    "type": "groups_reducer",
    "groupBy": {
      "sort": {
        "type": "ascending"
      },
      "type": "date",
      "groupBy": "day",
      "property": "Entry / Exit Date",
      "propertyId": "n]~]"
    },
    "aggregationConfig": {
      "aggregation": {
        "property": "Actual RR achieved: W(+1), L(-1), BE(0)",
        "propertyId": "MB>A",
        "aggregator": "sum"
      },
      "seriesFormat": {
        "displayType": "line"
      },
      "stackOptions": {
        "groupBy": {
          "sort": {
            "type": "ascending"
          },
          "type": "relation",
          "property": "Account",
          "propertyId": "Dj<V"
        }
      }
    }
  },
  "chartFormat": {
    "mainSort": "x-ascending",
    "colorTheme": "red",
    "hideLegend": false,
    "axisGridLine": "none",
    "axisGroupStyle": "side_by_side",
    "axisShowDataLabels": true,
    "axisHideEmptyGroups": true
  }
}
```

### Daily

```json
{
  "type": "line",
  "dataConfig": {
    "type": "groups_reducer",
    "groupBy": {
      "sort": {
        "type": "ascending"
      },
      "type": "date",
      "groupBy": "day",
      "property": "Entry / Exit Date",
      "propertyId": "n]~]"
    },
    "aggregationConfig": {
      "aggregation": {
        "property": "Actual RR achieved: W(+1), L(-1), BE(0)",
        "propertyId": "MB>A",
        "aggregator": "sum"
      },
      "seriesFormat": {
        "displayType": "line"
      },
      "stackOptions": {
        "groupBy": {
          "sort": {
            "type": "ascending"
          },
          "type": "relation",
          "property": "Account",
          "propertyId": "Dj<V"
        }
      }
    }
  },
  "chartFormat": {
    "mainSort": "x-ascending",
    "hideLegend": false,
    "axisGroupStyle": "side_by_side",
    "axisHideEmptyGroups": true
  }
}
```

### Weekly

```json
{
  "type": "line",
  "dataConfig": {
    "type": "groups_reducer",
    "groupBy": {
      "sort": {
        "type": "ascending"
      },
      "type": "date",
      "groupBy": "week",
      "property": "Entry / Exit Date",
      "propertyId": "n]~]"
    },
    "aggregationConfig": {
      "aggregation": {
        "property": "Actual RR achieved: W(+1), L(-1), BE(0)",
        "propertyId": "MB>A",
        "aggregator": "sum"
      },
      "seriesFormat": {
        "displayType": "line"
      },
      "stackOptions": {
        "groupBy": {
          "sort": {
            "type": "ascending"
          },
          "type": "relation",
          "property": "Account",
          "propertyId": "Dj<V"
        }
      }
    }
  },
  "chartFormat": {
    "mainSort": "x-ascending",
    "hideLegend": false,
    "axisGroupStyle": "side_by_side",
    "axisHideEmptyGroups": true
  }
}
```

## View inventory

| Name | Type | Has chart |
| --- | --- | --- |
|  | table | no |
|  | table | no |
|   | table | no |
|   | gallery | no |
|  | table | no |
|  | table | no |
| Models | gallery | no |
| STATS | table | no |
|  | table | no |
| Signal | table | no |
|  | table | no |
|  | table | no |
| Bias Review | table | no |
| by Year | table | no |
| This Year | table | no |
| by Month | table | no |
| This Month | table | no |
| by Day | table | no |
| This Week | table | no |
|  | table | no |
| Report | board | no |
| Lesson Learned | gallery | no |
|  | table | no |
| Trade Timeline | table | no |
|  | table | no |
|  | table | no |
|  | table | no |
|  | table | no |
| Researching | table | no |
| Active Watchlist | table | no |
| by Status | board | no |
| By Strategy | board | no |
|   | table | no |
| Mistakes | table | no |
|  | table | no |
| Entry Performance | table | no |
|  | table | no |
| Pre-Trade | list | no |
| Entry Rules | list | no |
| Exit Rules | list | no |
| Setting | table | no |
| Active Books | gallery | no |
| Today’s Tasks | gallery | no |
| Today’s Habits | list | no |
| Goals | gallery | no |
| Pinned Notes | list | no |
| Pinned Resources | gallery | no |
| Researching | gallery | no |
| Bias Reviews | gallery | no |
| Pre-Trade Checklist | list | no |
| Entry Rules | list | no |
| Exit Rules | list | no |
| Hide | list | no |
|  | table | no |
| Cumulative | chart | yes |
| Daily | chart | yes |
| Weekly | chart | yes |
| Monthly | chart | yes |
| R/R | chart | yes |
| Hide | list | no |
| Trades | table | no |
| Open | table | no |
| Gallery | gallery | no |
|   | list | no |
| Today | gallery | no |
| Current Week | gallery | no |
| This Month | gallery | no |
| This Year | gallery | no |
|   | list | no |
| today | table | no |
| Calendar | calendar | no |
| Performance Rating | board | no |
| All | table | no |
| This Week | table | no |
| Current Month | table | no |
| Gallery | gallery | no |
| Performance Rating | board | no |
| All | table | no |
| Current Year | table | no |
| Gallery | gallery | no |
| Performance Rating | board | no |
| All | table | no |
| Top 5 Profit | board | no |
| Top 5 R/R | board | no |
| Top 5 Win Streak | board | no |
| Top 5 Total Trades | board | no |
| Top 5 Win | board | no |
| Top 5 Losses | board | no |
| Top 5 Breakevens | board | no |
| Daily Log | table | no |
| by Years | table | no |
| by Month | table | no |
| by Day | table | no |
| by Hour | table | no |
| Books | table | no |
| Books Gallery | gallery | no |
| Categories | gallery | no |
| Board | board | no |
| Authors | gallery | no |
| Quotes | gallery | no |
| Favorites | gallery | no |
| Books | gallery | no |
|  | table | no |
|   | gallery | no |
| Type | gallery | no |
|   | gallery | no |
|   | table | no |
|   | board | no |
| All Notebooks | gallery | no |
| All Notes | list | no |
| New | list | no |
| In Progress | list | no |
| Completed | list | no |
| Archived | list | no |
| Types | gallery | no |
| Charts | gallery | no |
| Today | table | no |
| Kanban | board | no |
|  | timeline | no |
| Calendar | calendar | no |
| Archived | table | no |
|   | table | no |
| Habits | table | no |
| This Month | gallery | no |
| This Year | gallery | no |
| Archived | table | no |
| Records | table | no |
| Setting | table | no |
| Goals | gallery | no |
| Tasks | list | no |
| Areas | gallery | no |
| Accounts | gallery | no |
| Recent | list | no |
| Daily | list | no |
| Weekly | list | no |
| Monthly | list | no |
| Yearly | list | no |
| Recent | list | no |
| Daily | list | no |
| Weekly | list | no |
| Monthly | list | no |
| Yearly | list | no |
| Budgets | gallery | no |
| Recent Account Transfers | list | no |
| Planning | gallery | no |
| In Progress | gallery | no |
| Achieved | list | no |
| Subscriptions | gallery | no |
| Hide | list | no |
| Accounts | chart | yes |
| Models | chart | yes |
| Instruments | chart | yes |
| Type of Trade | chart | yes |
| Sessions | chart | yes |
| Entry TF | chart | yes |
| Confluences | chart | yes |
| Key Levels | chart | yes |
| Entry Signal | chart | yes |
| Order Type | chart | yes |
| SL Management | chart | yes |
| TP Management | chart | yes |
| Market Conditions | chart | yes |
| Daily | chart | yes |
| Weekly | chart | yes |
| Accounts | chart | yes |
| Models | chart | yes |
| Instruments | chart | yes |
| Week Day | chart | yes |
| Hours | chart | yes |
| Type of Trade | chart | yes |
| News Impact | chart | yes |
| Confluences | chart | yes |
| Key Levels | chart | yes |
| Entry Signal | chart | yes |
| Sessions | chart | yes |
| Entry TF | chart | yes |
| Order Type | chart | yes |
| Market Conditions | chart | yes |
| SL Management | chart | yes |
| TP Management | chart | yes |
| Positon | chart | yes |
| Accounts | chart | yes |
| Models | chart | yes |
| Instruments | chart | yes |
| Week Day | chart | yes |
| Hours | chart | yes |
| Type of Trade | chart | yes |
| News Impact | chart | yes |
| Sessions | chart | yes |
| Entry TF | chart | yes |
| Confluences | chart | yes |
| Key Levels | chart | yes |
| Entry Signal | chart | yes |
| Order Type | chart | yes |
| Market Conditions | chart | yes |
| Accounts | chart | yes |
| Models | chart | yes |
| Accounts | table | no |
| Account Report | table | no |
| Models | table | no |
| Sessions | table | no |
| Symbols | table | no |
| Entry TimeFrames | table | no |
| Confluences | table | no |
| Key Levels | table | no |
| Entry Signal | table | no |
| Market Conditions | table | no |
| Entries Performance | table | no |
| SL Management | table | no |
| TP Management | table | no |
| News Impact | table | no |
| Types of Trades | table | no |
| Mistakes | table | no |
| Order Types | table | no |
| Setup Grade | table | no |
| Markets | table | no |
| by Years | table | no |
| by Month | table | no |
| by Day | table | no |
| by Hours | table | no |
| Today Report | table | no |
| Current Month Report | table | no |
| Current Year Report | table | no |
| Transactions | table | no |
| Setting | table | no |
| Backtest | table | no |
| Open | table | no |
| Backtest Gallery | gallery | no |
|   | table | no |
| Cumulative P/L | chart | yes |
| Daily P/L | chart | yes |
| Weekly P/L | chart | yes |
| Monthly P/L | chart | yes |
| Position P/L | chart | yes |
| Account P/L | chart | yes |
| Model P/L | chart | yes |
| Instruments P/L | chart | yes |
| Week Day P/L | chart | yes |
| Hours P/L | chart | yes |
| Type of Trade P/L | chart | yes |
| Entry-TF P/L | chart | yes |
| Session P/L | chart | yes |
| Confluences P/L | chart | yes |
| Key Levels P/L | chart | yes |
| Entry-Signal P/L | chart | yes |
| News-Impact P/L | chart | yes |
| Order-Type P/L | chart | yes |
| Market Conditions P/L | chart | yes |
| SL Management P/L | chart | yes |
| TP Management P/L | chart | yes |
