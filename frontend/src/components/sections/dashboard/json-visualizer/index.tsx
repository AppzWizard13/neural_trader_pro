import { useState, ChangeEvent, useMemo } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Container from '@mui/material/Container';
import IconifyIcon from 'components/base/IconifyIcon';

// Define proper JSON types for FOREX data
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonObject
  | JsonArray;

export interface JsonObject {
  [key: string]: JsonValue;
}

export interface JsonArray extends Array<JsonValue> {}

interface TradingSignal {
  pair: string;
  direction: 'BUY' | 'SELL';
  confidence_level: string;
  entry_zone: string;
  take_profit_1: string;
  take_profit_2: string;
  stop_loss: string;
  expected_movement: string;
  risk_reward_ratio: string;
  optimal_entry_time: string;
  setup_quality: string;
}

interface MarketData {
  current_price: number;
  daily_change: string;
  daily_bias: string;
  premium_discount_zones: {
    premium: string;
    discount: string;
  };
}

// Enhanced Bar Chart Component for Confidence Visualization - Full Width
const ConfidenceBarChart = ({ signals }: { signals: TradingSignal[] }) => {
  const chartData = signals.map(signal => {
    const match = signal.confidence_level.match(/(\d+)\/10/);
    const confidence = match ? parseInt(match[1]) : 0;
    return {
      pair: signal.pair,
      confidence: confidence * 10,
      direction: signal.direction,
      setupQuality: signal.setup_quality
    };
  });

  return (
    <Paper 
      elevation={3} 
      sx={{ 
        p: { xs: 3, sm: 4, md: 5 }, 
        mb: { xs: 3, sm: 4, md: 5 },
        borderRadius: 4,
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        border: '1px solid #e3f2fd',
        width: '100%',
        overflow: 'hidden'
      }}
    >
      <Typography 
        variant="h4" 
        component="h2"
        gutterBottom 
        sx={{ 
          color: 'text.primary',
          fontWeight: 700,
          mb: 4,
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          flexWrap: 'wrap'
        }}
      >
        <IconifyIcon icon="mdi:chart-bar" style={{ fontSize: 32 }} />
        Trading Confidence Analysis
      </Typography>
      
      <Box sx={{ mt: 3 }}>
        <Stack spacing={4}>
          {chartData.map((data, index) => (
            <Box key={index} sx={{ width: '100%' }}>
              <Stack 
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between" 
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                sx={{ mb: 2 }}
                spacing={2}
              >
                <Stack direction="row" alignItems="center" spacing={3} sx={{ minWidth: 0, flex: 1 }}>
                  <Avatar
                    sx={{
                      bgcolor: data.direction === 'BUY' ? '#4caf50' : '#f44336',
                      width: 48,
                      height: 48,
                      fontSize: '1rem',
                      fontWeight: 'bold'
                    }}
                  >
                    {data.pair.substring(0, 3)}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography 
                      variant="h5" 
                      fontWeight="bold" 
                      sx={{ 
                        wordBreak: 'break-word',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {data.pair}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={2} sx={{ flexShrink: 0 }}>
                    <Chip 
                      label={data.direction}
                      size="medium"
                      color={data.direction === 'BUY' ? 'success' : 'error'}
                      sx={{ 
                        fontWeight: 'bold',
                        fontSize: '0.875rem',
                        minWidth: 80
                      }}
                    />
                    <Chip 
                      label={`Grade ${data.setupQuality}`}
                      size="medium"
                      variant="outlined"
                      color={data.setupQuality === 'A+' ? 'success' : data.setupQuality === 'A' ? 'info' : 'warning'}
                      sx={{ 
                        fontWeight: 'bold',
                        fontSize: '0.875rem',
                        minWidth: 90
                      }}
                    />
                  </Stack>
                </Stack>
                <Typography 
                  variant="h4" 
                  fontWeight="bold" 
                  color="primary"
                  sx={{ flexShrink: 0 }}
                >
                  {data.confidence}%
                </Typography>
              </Stack>
              
              <Box sx={{ position: 'relative', height: 48, mb: 3, width: '100%' }}>
                <LinearProgress
                  variant="determinate"
                  value={data.confidence}
                  sx={{
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: '#e0e0e0',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)',
                    width: '100%',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: data.confidence >= 80 ? '#4caf50' : 
                                     data.confidence >= 60 ? '#ff9800' : '#f44336',
                      borderRadius: 24,
                      background: data.confidence >= 80 
                        ? 'linear-gradient(90deg, #4caf50 0%, #66bb6a 100%)'
                        : data.confidence >= 60 
                        ? 'linear-gradient(90deg, #ff9800 0%, #ffb74d 100%)'
                        : 'linear-gradient(90deg, #f44336 0%, #ef5350 100%)',
                    }
                  }}
                />
                <Typography
                  variant="h6"
                  sx={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    color: 'white',
                    fontWeight: 'bold',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                    fontSize: '1.2rem',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {data.confidence}% Confidence
                </Typography>
              </Box>
              
              {index < chartData.length - 1 && (
                <Divider sx={{ mt: 3, opacity: 0.3 }} />
              )}
            </Box>
          ))}
        </Stack>
      </Box>
    </Paper>
  );
};

const JsonDataVisualizer = () => {
  const [jsonInput, setJsonInput] = useState('');
  const [parsedData, setParsedData] = useState<JsonValue | null>(null);
  const [error, setError] = useState<string>('');

  const handleJsonInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setJsonInput(e.target.value);
    setError('');
  };

  const parseJson = () => {
    try {
      if (!jsonInput.trim()) {
        setError('Please enter JSON data');
        return;
      }
      
      const parsed: JsonValue = JSON.parse(jsonInput);
      setParsedData(parsed);
      setError('');
    } catch (err) {
      setError('Invalid JSON format. Please check your input.');
      setParsedData(null);
    }
  };

  const clearData = () => {
    setJsonInput('');
    setParsedData(null);
    setError('');
  };

  // Load sample FOREX data
  const loadSampleData = () => {
    const sampleData = {
      "CURRENT_MARKET_SNAPSHOT": {
        "EURUSD": {
          "current_price": 1.1683,
          "daily_change": "+0.0004 (+0.04%)",
          "daily_high_low_range": "1.1573-1.1683",
          "premium_discount_zones": {
            "premium": "1.1700-1.1720",
            "discount": "1.1650-1.1670"
          },
          "daily_bias": "Bullish structure",
          "institutional_levels": "1.1690 pivot, 1.1700 resistance"
        },
        "XAUUSD": {
          "current_price": 3391,
          "daily_change": "Mixed consolidation",
          "daily_high_low_range": "3350-3420",
          "premium_discount_zones": {
            "premium": "3405-3420",
            "discount": "3372-3391"
          },
          "daily_bias": "Bullish structure with correction",
          "institutional_levels": "3372 key support, 3405 resistance"
        },
        "GBPUSD": {
          "current_price": 1.3499,
          "daily_change": "-0.00095 (-0.07%)",
          "daily_high_low_range": "1.3360-1.3545",
          "premium_discount_zones": {
            "premium": "1.3590-1.3605",
            "discount": "1.3360-1.3390"
          },
          "daily_bias": "Bearish momentum from rejection",
          "institutional_levels": "1.3590 major resistance, 1.3300 demand zone"
        }
      },
      "TRADING_SIGNALS": [
        {
          "pair": "EURUSD",
          "direction": "BUY",
          "confidence_level": "7/10",
          "entry_zone": "1.1660-1.1675",
          "take_profit_1": "1.1700",
          "take_profit_2": "1.1730",
          "stop_loss": "1.1640",
          "expected_movement": "40 pips",
          "risk_reward_ratio": "1:3",
          "optimal_entry_time": "London/NY overlap 1:00-3:00 PM GMT",
          "setup_quality": "A"
        },
        {
          "pair": "XAUUSD", 
          "direction": "BUY",
          "confidence_level": "8/10",
          "entry_zone": "3380-3390",
          "take_profit_1": "3420",
          "take_profit_2": "3450",
          "stop_loss": "3360",
          "expected_movement": "40 points",
          "risk_reward_ratio": "1:4",
          "optimal_entry_time": "New York kill zone 8:00-11:00 AM EST",
          "setup_quality": "A+"
        },
        {
          "pair": "GBPUSD",
          "direction": "SELL", 
          "confidence_level": "8/10",
          "entry_zone": "1.3550-1.3590",
          "take_profit_1": "1.3450",
          "take_profit_2": "1.3350",
          "stop_loss": "1.3620",
          "expected_movement": "100 pips",
          "risk_reward_ratio": "1:3",
          "optimal_entry_time": "London open 2:00-5:00 AM EST",
          "setup_quality": "A+"
        }
      ]
    };
    
    setJsonInput(JSON.stringify(sampleData, null, 2));
    setParsedData(sampleData);
    setError('');
  };

  // Extract trading signals from parsed data
  const tradingSignals = useMemo((): TradingSignal[] => {
    if (!parsedData || typeof parsedData !== 'object' || parsedData === null) return [];
    
    const data = parsedData as JsonObject;
    const signals = data.TRADING_SIGNALS as JsonArray;
    
    if (!Array.isArray(signals)) return [];
    
    return signals.filter((signal): signal is TradingSignal => 
      typeof signal === 'object' && signal !== null && 'pair' in signal
    ) as TradingSignal[];
  }, [parsedData]);

  // Extract market snapshot data
  const marketSnapshot = useMemo(() => {
    if (!parsedData || typeof parsedData !== 'object' || parsedData === null) return null;
    
    const data = parsedData as JsonObject;
    return data.CURRENT_MARKET_SNAPSHOT as JsonObject;
  }, [parsedData]);

  // Get confidence percentage and color
  const getConfidenceData = (confidence: string) => {
    const match = confidence.match(/(\d+)\/10/);
    const percentage = match ? parseInt(match[1]) * 10 : 0;
    
    let color: 'success' | 'warning' | 'error' = 'error';
    if (percentage >= 80) color = 'success';
    else if (percentage >= 60) color = 'warning';
    
    return { percentage, color };
  };

  // Get direction icon and color
  const getDirectionData = (direction: 'BUY' | 'SELL') => {
    return direction === 'BUY' 
      ? { icon: 'mdi:trending-up', color: '#2e7d32', bgColor: '#e8f5e8' }
      : { icon: 'mdi:trending-down', color: '#d32f2f', bgColor: '#ffeaea' };
  };

  // Get setup quality color
  const getSetupQualityColor = (quality: string): 'success' | 'warning' | 'info' | 'error' => {
    if (quality === 'A+') return 'success';
    if (quality === 'A') return 'info';
    if (quality === 'B') return 'warning';
    return 'error';
  };

  // Get bias sentiment
  const getBiasSentiment = (bias: string) => {
    const isBullish = bias.toLowerCase().includes('bullish');
    const isBearish = bias.toLowerCase().includes('bearish');
    
    if (isBullish) return { sentiment: 'BULLISH', color: '#2e7d32', icon: 'mdi:bull' };
    if (isBearish) return { sentiment: 'BEARISH', color: '#d32f2f', icon: 'mdi:bear' };
    return { sentiment: 'NEUTRAL', color: '#ed6c02', icon: 'mdi:minus' };
  };

  return (
    <Container maxWidth={false} sx={{ py: { xs: 2, sm: 3, md: 4 }, px: { xs: 2, sm: 3, md: 4 } }}>
      {/* Enhanced Header - Full Width */}
      <Paper 
        elevation={4}
        sx={{ 
          p: { xs: 3, sm: 4, md: 6 }, 
          borderRadius: 4,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          mb: { xs: 3, sm: 4, md: 5 },
          textAlign: 'center',
          width: '100%',
          overflow: 'hidden'
        }}
      >
        <Stack spacing={3} alignItems="center">
          <IconifyIcon icon="mdi:chart-line-variant" style={{ fontSize: 56 }} />
          <Typography 
            variant="h2" 
            component="h1"
            sx={{ 
              fontWeight: 800,
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              mb: 1,
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
              wordBreak: 'break-word'
            }}
          >
            FOREX Trading Dashboard
          </Typography>
          <Typography 
            variant="h5" 
            sx={{ 
              opacity: 0.9,
              fontWeight: 400,
              maxWidth: '100%',
              fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.5rem' },
              wordBreak: 'break-word'
            }}
          >
            Professional Trading Signal Analysis & Market Intelligence Platform
          </Typography>
        </Stack>
      </Paper>

      {/* Enhanced JSON Input Section - Full Width */}
      <Paper 
        elevation={2}
        sx={{ 
          p: { xs: 3, sm: 4, md: 5 }, 
          mb: { xs: 3, sm: 4, md: 5 }, 
          borderRadius: 3,
          border: '1px solid #e0e0e0',
          background: '#fafafa',
          width: '100%',
          overflow: 'hidden'
        }}
      >
        <Stack spacing={4}>
          <Typography 
            variant="h4" 
            component="h2"
            sx={{ 
              color: 'text.primary',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap'
            }}
          >
            <IconifyIcon icon="mdi:code-json" />
            Trading Data Input
          </Typography>
          
          <TextField
            multiline
            rows={10}
            fullWidth
            variant="outlined"
            placeholder='Paste your FOREX trading analysis JSON data here...'
            value={jsonInput}
            onChange={handleJsonInputChange}
            sx={{ 
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'white',
                fontSize: '0.875rem',
                fontFamily: 'monospace'
              }
            }}
          />
          
          <Stack 
            direction={{ xs: 'column', sm: 'row' }}
            spacing={3}
            sx={{ pt: 1 }}
          >
            <Button
              variant="contained"
              onClick={parseJson}
              startIcon={<IconifyIcon icon="mdi:chart-line" />}
              size="large"
              sx={{ 
                py: 2,
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
                fontSize: '1.1rem',
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976D2 30%, #0288D1 90%)',
                },
                flex: { xs: 'auto', sm: 1 }
              }}
            >
              Analyze Trading Data
            </Button>
            <Button
              variant="outlined"
              onClick={loadSampleData}
              startIcon={<IconifyIcon icon="mdi:database-outline" />}
              size="large"
              sx={{ 
                py: 2,
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
                fontSize: '1.1rem',
                flex: { xs: 'auto', sm: 1 }
              }}
            >
              Load Sample Data
            </Button>
            <Button
              variant="text"
              onClick={clearData}
              startIcon={<IconifyIcon icon="mdi:refresh" />}
              size="large"
              sx={{ 
                py: 2,
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
                fontSize: '1.1rem',
                flex: { xs: 'auto', sm: 1 }
              }}
            >
              Clear All
            </Button>
          </Stack>

          {error && (
            <Alert 
              severity="error" 
              sx={{ 
                borderRadius: 2,
                '& .MuiAlert-message': {
                  fontSize: '1.1rem'
                }
              }}
            >
              {error}
            </Alert>
          )}
        </Stack>
      </Paper>

      {/* Bar Chart Section - Full Width */}
      {tradingSignals.length > 0 && (
        <ConfidenceBarChart signals={tradingSignals} />
      )}

      {/* Enhanced Trading Signals Cards - Full Width Grid */}
      {tradingSignals.length > 0 && (
        <Box sx={{ mb: { xs: 4, sm: 5, md: 6 }, width: '100%' }}>
          <Typography 
            variant="h4" 
            component="h2"
            gutterBottom 
            sx={{ 
              color: 'text.primary',
              fontWeight: 700,
              mb: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap'
            }}
          >
            <IconifyIcon icon="mdi:signal-variant" />
            Active Trading Signals
          </Typography>
          
          <Grid container spacing={{ xs: 3, sm: 4, md: 5 }}>
            {tradingSignals.map((signal, index) => {
              const confidenceData = getConfidenceData(signal.confidence_level);
              const directionData = getDirectionData(signal.direction);
              
              return (
                <Grid item xs={12} key={index}>
                  <Card 
                    sx={{ 
                      border: `3px solid ${directionData.color}30`,
                      borderRadius: 4,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        boxShadow: '0 12px 48px rgba(0,0,0,0.18)',
                        transform: 'translateY(-8px)',
                        borderColor: directionData.color
                      },
                      width: '100%',
                      overflow: 'hidden'
                    }}
                  >
                    <CardHeader
                      avatar={
                        <Badge 
                          badgeContent={signal.setup_quality} 
                          color={getSetupQualityColor(signal.setup_quality)}
                        >
                          <Avatar 
                            sx={{ 
                              bgcolor: directionData.bgColor, 
                              color: directionData.color,
                              fontSize: '1.2rem',
                              fontWeight: 'bold',
                              width: 56,
                              height: 56
                            }}
                          >
                            {signal.pair.substring(0, 3)}
                          </Avatar>
                        </Badge>
                      }
                      title={
                        <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap">
                          <Typography variant="h4" fontWeight="bold">
                            {signal.pair}
                          </Typography>
                          <Chip 
                            icon={<IconifyIcon icon={directionData.icon} />}
                            label={signal.direction}
                            color={signal.direction === 'BUY' ? 'success' : 'error'}
                            size="medium"
                            variant="filled"
                            sx={{ 
                              fontWeight: 'bold',
                              fontSize: '1rem',
                              py: 1
                            }}
                          />
                        </Stack>
                      }
                      subheader={
                        <Typography 
                          variant="h6" 
                          color="text.secondary" 
                          sx={{ 
                            mt: 1,
                            wordBreak: 'break-word',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {signal.optimal_entry_time}
                        </Typography>
                      }
                      sx={{ pb: 2, px: 4, pt: 4 }}
                    />
                    
                    <CardContent sx={{ pt: 0, px: 4, pb: 4 }}>
                      {/* Enhanced Confidence Level */}
                      <Box sx={{ mb: 4 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                          <Typography variant="h5" fontWeight="600" color="text.primary">
                            Confidence Level
                          </Typography>
                          <Typography variant="h4" fontWeight="bold" color="primary">
                            {signal.confidence_level}
                          </Typography>
                        </Stack>
                        <LinearProgress 
                          variant="determinate" 
                          value={confidenceData.percentage}
                          color={confidenceData.color}
                          sx={{ 
                            height: 16, 
                            borderRadius: 8,
                            backgroundColor: '#e0e0e0'
                          }}
                        />
                      </Box>

                      {/* Enhanced Entry & Exit Levels */}
                      <Stack spacing={4}>
                        <Box 
                          sx={{ 
                            p: 3, 
                            backgroundColor: '#f8f9fa', 
                            borderRadius: 3,
                            border: '2px solid #e9ecef'
                          }}
                        >
                          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                            Entry Zone
                          </Typography>
                          <Typography variant="h4" fontWeight="bold" color="primary">
                            {signal.entry_zone}
                          </Typography>
                        </Box>

                        <Grid container spacing={3}>
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#e8f5e8', borderRadius: 3 }}>
                              <Typography variant="h6" color="success.dark" fontWeight="bold" sx={{ mb: 1 }}>
                                TAKE PROFIT 1
                              </Typography>
                              <Typography variant="h4" fontWeight="bold" color="success.main">
                                {signal.take_profit_1}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#e8f5e8', borderRadius: 3 }}>
                              <Typography variant="h6" color="success.dark" fontWeight="bold" sx={{ mb: 1 }}>
                                TAKE PROFIT 2
                              </Typography>
                              <Typography variant="h4" fontWeight="bold" color="success.main">
                                {signal.take_profit_2}
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>

                        <Grid container spacing={3}>
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#ffeaea', borderRadius: 3 }}>
                              <Typography variant="h6" color="error.dark" fontWeight="bold" sx={{ mb: 1 }}>
                                STOP LOSS
                              </Typography>
                              <Typography variant="h4" fontWeight="bold" color="error.main">
                                {signal.stop_loss}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#fff3e0', borderRadius: 3 }}>
                              <Typography variant="h6" color="warning.dark" fontWeight="bold" sx={{ mb: 1 }}>
                                R:R RATIO
                              </Typography>
                              <Typography variant="h4" fontWeight="bold" color="warning.main">
                                {signal.risk_reward_ratio}
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>

                        <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#f3e5f5', borderRadius: 3 }}>
                          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                            Expected Movement
                          </Typography>
                          <Typography variant="h4" fontWeight="bold" color="secondary">
                            {signal.expected_movement}
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {/* Enhanced Market Sentiment Overview - Full Width */}
      {marketSnapshot && (
        <Box sx={{ mb: { xs: 4, sm: 5, md: 6 }, width: '100%' }}>
          <Typography 
            variant="h4" 
            component="h2"
            gutterBottom 
            sx={{ 
              color: 'text.primary',
              fontWeight: 700,
              mb: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap'
            }}
          >
            <IconifyIcon icon="mdi:finance" />
            Market Sentiment Overview
          </Typography>
          
          <Grid container spacing={{ xs: 3, sm: 4, md: 5 }}>
            {Object.entries(marketSnapshot).map(([pair, data]) => {
              if (typeof data !== 'object' || data === null) return null;
              
              const marketData = data as JsonObject;
              const dailyBias = marketData.daily_bias as string;
              const currentPrice = marketData.current_price as number;
              const dailyChange = marketData.daily_change as string;
              
              const biasData = getBiasSentiment(dailyBias);
              
              return (
                <Grid item xs={12} sm={6} lg={4} key={pair}>
                  <Card 
                    sx={{ 
                      height: '100%',
                      borderRadius: 4,
                      transition: 'all 0.3s ease',
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'translateY(-6px)',
                        boxShadow: '0 16px 32px rgba(0,0,0,0.15)'
                      }
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 5 }}>
                      <Stack alignItems="center" spacing={3}>
                        <Box
                          sx={{
                            width: 80,
                            height: 80,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: `${biasData.color}20`,
                            mb: 1
                          }}
                        >
                          <IconifyIcon 
                            icon={biasData.icon} 
                            style={{ fontSize: 40, color: biasData.color }} 
                          />
                        </Box>
                        
                        <Typography variant="h4" fontWeight="bold">
                          {pair}
                        </Typography>
                        
                        <Typography variant="h3" fontWeight="bold" color="text.primary">
                          {currentPrice}
                        </Typography>
                        
                        <Typography 
                          variant="h5" 
                          fontWeight="bold"
                          color={dailyChange.includes('+') ? 'success.main' : 'error.main'}
                          sx={{ wordBreak: 'break-word' }}
                        >
                          {dailyChange}
                        </Typography>
                        
                        <Chip 
                          label={biasData.sentiment}
                          sx={{ 
                            backgroundColor: `${biasData.color}20`,
                            color: biasData.color,
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            py: 2,
                            px: 3,
                            height: 40
                          }}
                        />
                        
                        <Typography 
                          variant="body1" 
                          color="text.secondary" 
                          textAlign="center"
                          sx={{ 
                            mt: 2,
                            fontStyle: 'italic',
                            wordBreak: 'break-word',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical'
                          }}
                        >
                          {dailyBias}
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {/* Enhanced Trading Signals Summary Table - Full Width */}
      {tradingSignals.length > 0 && (
        <Box sx={{ mb: { xs: 4, sm: 5, md: 6 }, width: '100%' }}>
          <Typography 
            variant="h4" 
            component="h2"
            gutterBottom 
            sx={{ 
              color: 'text.primary',
              fontWeight: 700,
              mb: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap'
            }}
          >
            <IconifyIcon icon="mdi:table" />
            Signals Summary Table
          </Typography>
          
          <TableContainer 
            component={Paper} 
            elevation={3}
            sx={{ 
              borderRadius: 4,
              overflow: 'auto',
              border: '1px solid #e0e0e0',
              width: '100%'
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem', py: 3, minWidth: 120 }}>
                    Pair
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem', py: 3, minWidth: 120 }}>
                    Direction
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem', py: 3, minWidth: 180 }}>
                    Confidence
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem', py: 3, minWidth: 160 }}>
                    Entry Zone
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem', py: 3, minWidth: 120 }}>
                    R:R Ratio
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem', py: 3, minWidth: 140 }}>
                    Setup Quality
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tradingSignals.map((signal, index) => {
                  const confidenceData = getConfidenceData(signal.confidence_level);
                  
                  return (
                    <TableRow 
                      key={index} 
                      hover
                      sx={{ 
                        '&:nth-of-type(odd)': { backgroundColor: '#fafafa' },
                        '&:hover': { backgroundColor: '#f0f0f0' }
                      }}
                    >
                      <TableCell sx={{ py: 3 }}>
                        <Typography variant="h6" fontWeight="bold">
                          {signal.pair}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 3 }}>
                        <Chip 
                          label={signal.direction}
                          color={signal.direction === 'BUY' ? 'success' : 'error'}
                          size="medium"
                          icon={<IconifyIcon icon={getDirectionData(signal.direction).icon} />}
                          sx={{ 
                            fontWeight: 'bold',
                            fontSize: '0.875rem',
                            minWidth: 80
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 3 }}>
                        <Box sx={{ minWidth: 150 }}>
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <LinearProgress 
                              variant="determinate" 
                              value={confidenceData.percentage}
                              color={confidenceData.color}
                              sx={{ 
                                flexGrow: 1, 
                                height: 10, 
                                borderRadius: 5,
                                minWidth: 80
                              }}
                            />
                            <Typography variant="body1" fontWeight="bold" sx={{ minWidth: 50 }}>
                              {signal.confidence_level}
                            </Typography>
                          </Stack>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 3 }}>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            fontFamily: 'monospace', 
                            fontWeight: 'bold',
                            wordBreak: 'break-word'
                          }}
                        >
                          {signal.entry_zone}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 3 }}>
                        <Chip 
                          label={signal.risk_reward_ratio}
                          variant="outlined"
                          size="medium"
                          color="primary"
                          sx={{ 
                            fontWeight: 'bold',
                            fontSize: '0.875rem'
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 3 }}>
                        <Chip 
                          label={signal.setup_quality}
                          color={getSetupQualityColor(signal.setup_quality)}
                          size="medium"
                          sx={{ 
                            fontWeight: 'bold',
                            fontSize: '0.875rem'
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Enhanced Raw JSON Display - Full Width */}
      {parsedData && (
        <Box sx={{ width: '100%' }}>
          <Typography 
            variant="h4" 
            component="h2"
            gutterBottom 
            sx={{ 
              color: 'text.primary',
              fontWeight: 700,
              mb: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap'
            }}
          >
            <IconifyIcon icon="mdi:code-braces" />
            Raw Data Preview
          </Typography>
          <Paper 
            elevation={3}
            sx={{ 
              p: 4, 
              backgroundColor: '#f8f9fa', 
              maxHeight: 500, 
              overflow: 'auto',
              border: '1px solid #e0e0e0',
              borderRadius: 3,
              width: '100%'
            }}
          >
            <pre style={{ 
              margin: 0, 
              fontFamily: '"Fira Code", "Consolas", monospace', 
              fontSize: '0.875rem',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              color: '#2d3748',
              lineHeight: 1.6,
              overflow: 'hidden'
            }}>
              {JSON.stringify(parsedData, null, 2)}
            </pre>
          </Paper>
        </Box>
      )}
    </Container>
  );
};

export default JsonDataVisualizer;
