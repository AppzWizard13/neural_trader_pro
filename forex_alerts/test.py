{
  "market_analysis": {
    "date": "YYYY-MM-DD",
    "session": "London_NY_Overlap",
    "time_range": "1:00-5:00 PM GMT",
    "analyst_methodology": "ICT_Inner_Circle_Trader",
    "market_snapshot": {
      "current_pricing": {
        "EURUSD": {
          "price": 0.0000,
          "last_close": "Friday_DD_MMM_YYYY",
          "daily_range": {
            "high": 0.0000,
            "low": 0.0000
          },
          "market_state": "market_condition"
        },
        "XAUUSD": {
          "price": 0000.00,
          "last_close": "Friday_DD_MMM_YYYY",
          "daily_change": "+/-X.XX%",
          "daily_range": {
            "high": 0000.00,
            "low": 0000.00
          },
          "market_state": "market_condition"
        },
        "GBPUSD": {
          "price": 0.0000,
          "last_close": "Friday_DD_MMM_YYYY",
          "daily_range": {
            "high": 0.0000,
            "low": 0.0000
          },
          "market_state": "market_condition"
        }
      },
      "session_bias": {
        "primary_bias": "USD_Strength/USD_Weakness",
        "DXY": {
          "value": 00.00,
          "monthly_change": "+/-X.XX%"
        },
        "institutional_flow": {
          "EUR_monthly_gain": "+/-X.XX%",
          "GBP_monthly_gain": "+/-X.XX%"
        },
        "liquidity_conditions": "market_liquidity_status"
      }
    },
    "technical_ict_analysis": {
      "EURUSD": {
        "market_structure": {
          "choch_status": "bullish/bearish/neutral",
          "bos_status": "description",
          "structure_bias": "bullish/bearish"
        },
        "fair_value_gaps": [
          {
            "type": "gap_type",
            "price_range": "X.XXXX-X.XXXX",
            "status": "active/filled"
          }
        ],
        "order_blocks": [
          {
            "type": "bullish_OB/bearish_OB",
            "price_range": "X.XXXX-X.XXXX",
            "origin": "formation_description",
            "quality": "high/medium/low"
          }
        ],
        "liquidity_analysis": {
          "buy_side_liquidity": "status",
          "sell_side_liquidity": "status",
          "next_target": "X.XXXX-X.XXXX"
        }
      },
      "XAUUSD": {
        "market_structure": {
          "structure_bias": "bullish/bearish",
          "displacement_level": "above/below_XXXX",
          "fvg_formation": "confirmed/pending"
        },
        "premium_discount_zones": {
          "premium_zone": "XXXX-XXXX",
          "discount_zone": "XXXX-XXXX",
          "optimal_entry_zone": "XXXX-XXXX"
        },
        "order_blocks": [
          {
            "type": "bullish_OB/bearish_OB",
            "price_range": "XXXX-XXXX",
            "confluence": "confluence_description",
            "quality": "premium/high/medium"
          }
        ],
        "liquidity_analysis": {
          "liquidity_sweep": "completed/pending",
          "current_state": "consolidation/trending",
          "next_targets": ["XXXX", "XXXX"]
        }
      },
      "GBPUSD": {
        "market_structure": {
          "momentum": "bullish/bearish",
          "resistance_test": "X.XXXX",
          "order_flow": "institutional_direction"
        },
        "order_blocks": [
          {
            "type": "demand_OB/supply_OB",
            "price_range": "X.XXXX-X.XXXX",
            "status": "providing_support/resistance"
          }
        ],
        "fair_value_gaps": [
          {
            "type": "gap_type",
            "price_range": "X.XXXX-X.XXXX",
            "status": "active/filled"
          }
        ]
      }
    },
    "fundamental_confluence": {
      "central_bank_policy": {
        "ECB": {
          "current_rate": "X.XX%",
          "stance": "hawkish/dovish/neutral",
          "impact": "policy_impact_description"
        },
        "Fed": {
          "current_rate": "X.XX-X.XX%",
          "stance": "hawkish/dovish/neutral",
          "next_meeting": "MMM_DD-DD_YYYY",
          "expectations": "rate_expectations"
        },
        "BoE": {
          "current_rate": "X.XX%",
          "recent_action": "action_description",
          "next_meeting": "MMM_DD_YYYY"
        }
      },
      "high_impact_events": {
        "next_4_8_hours": [
          "event_list"
        ],
        "week_ahead": [
          "event_list"
        ],
        "london_ny_overlap": "major_releases_status"
      },
      "inter_market_correlation": {
        "USD_strength_index": "strengthening/declining",
        "gold_risk_sentiment": "risk_on/risk_off_description",
        "bond_yields": "rising/falling/stabilizing"
      }
    }
  },
  "trading_signals": {
    "EURUSD": {
      "pair": "EURUSD",
      "direction": "BUY/SELL/WAIT",
      "confidence_level": "X/10",
      "entry_zone": {
        "min": 0.0000,
        "max": 0.0000,
        "type": "entry_type"
      },
      "take_profits": {
        "tp1": {
          "price": 0.0000,
          "risk_reward": "1:X",
          "type": "conservative"
        },
        "tp2": {
          "price": 0.0000,
          "risk_reward": "1:X",
          "type": "extended"
        }
      },
      "stop_loss": {
        "price": 0.0000,
        "reason": "invalidation_reason",
        "risk_reward": "1:X"
      },
      "expected_movement": {
        "tp1_pips": 00,
        "tp2_pips": 00,
        "minimum_pips": 00
      },
      "optimal_entry_time": "session_timing",
      "setup_quality": "A+/A/A-/B+/B",
      "probability": "XX%",
      "execution_status": "EXECUTE/WAIT/AVOID"
    },
    "XAUUSD": {
      "pair": "XAUUSD",
      "direction": "BUY/SELL/WAIT",
      "entry_condition": "condition_description",
      "confidence_level": "X/10",
      "entry_zone": {
        "min": 0000,
        "max": 0000,
        "type": "entry_type"
      },
      "take_profits": {
        "tp1": {
          "price": 0000,
          "risk_reward": "1:X",
          "type": "conservative"
        },
        "tp2": {
          "price": 0000,
          "risk_reward": "1:X",
          "type": "extended"
        }
      },
      "stop_loss": {
        "price": 0000,
        "reason": "invalidation_reason",
        "risk_reward": "1:X"
      },
      "expected_movement": {
        "tp1_points": 00,
        "tp2_points": 00,
        "minimum_points": 00
      },
      "optimal_entry_time": "session_timing",
      "setup_quality": "A+/A/A-/B+/B",
      "probability": "XX%",
      "execution_status": "EXECUTE/WAIT/AVOID"
    },
    "GBPUSD": {
      "pair": "GBPUSD",
      "direction": "BUY/SELL/WAIT",
      "confidence_level": "X/10",
      "entry_zone": {
        "min": 0.0000,
        "max": 0.0000,
        "type": "entry_type"
      },
      "take_profits": {
        "tp1": {
          "price": 0.0000,
          "risk_reward": "1:X",
          "type": "conservative"
        },
        "tp2": {
          "price": 0.0000,
          "risk_reward": "1:X",
          "type": "extended"
        }
      },
      "stop_loss": {
        "price": 0.0000,
        "reason": "invalidation_reason",
        "risk_reward": "1:X"
      },
      "expected_movement": {
        "tp1_pips": 00,
        "tp2_pips": 00,
        "minimum_pips": 00
      },
      "optimal_entry_time": "session_timing",
      "setup_quality": "A+/A/A-/B+/B",
      "probability": "XX%",
      "execution_status": "EXECUTE/WAIT/AVOID"
    }
  },
  "execution_framework": {
    "strategy_priority": {
      "primary": "PAIR",
      "secondary": "PAIR",
      "tertiary": "PAIR"
    },
    "risk_management": {
      "total_portfolio_risk": "X.X%",
      "position_allocation": {
        "XAUUSD": "X.X%",
        "EURUSD": "X.X%",
        "GBPUSD": "X.X%"
      },
      "position_sizing_rules": {
        "high_confidence_8-10": "full_size",
        "medium_confidence_6-7": "half_size",
        "minimum_setup_grade": "grade_requirement",
        "minimum_probability": "XX%",
        "minimum_risk_reward": "1:X"
      }
    },
    "market_conditions": {
      "execute_gold": "execution_condition",
      "execute_eur": "execution_condition",
      "wait_gbp": "wait_condition"
    },
    "position_management": {
      "partial_profits": "profit_taking_strategy",
      "trailing_stops": "stop_management",
      "structure_break_exit": "exit_strategy",
      "time_management": "session_management"
    }
  },
  "kill_zones": {
    "london_open": {
      "time": "2:00-5:00_AM_EST",
      "optimal_pairs": ["PAIR1", "PAIR2"],
      "expected_volatility": "high/medium/low"
    },
    "new_york_open": {
      "time": "8:00-11:00_AM_EST",
      "optimal_pairs": ["PAIR1", "PAIR2"],
      "expected_volatility": "highest/high/medium"
    },
    "london_ny_overlap": {
      "time": "1:00-5:00_PM_GMT",
      "optimal_pairs": ["all_pairs"],
      "liquidity": "maximum/high/medium"
    }
  },
  "overall_assessment": {
    "session_outlook": "EXECUTE/WAIT/AVOID",
    "primary_thesis": "market_thesis",
    "institutional_positioning": "positioning_description",
    "recommended_action": "action_recommendation",
    "market_structure_alignment": "alignment_description",
    "risk_reward_potential": "potential_assessment"
  }
}
