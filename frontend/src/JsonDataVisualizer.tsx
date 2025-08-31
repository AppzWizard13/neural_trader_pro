import { useState, ChangeEvent, useMemo } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import IconifyIcon from 'components/base/IconifyIcon';

interface JsonData {
  [key: string]: any;
}

interface DataStats {
  totalKeys: number;
  arrayCount: number;
  objectCount: number;
  primitiveCount: number;
  nullCount: number;
}

const JsonDataVisualizer = () => {
  const [jsonInput, setJsonInput] = useState('');
  const [parsedData, setParsedData] = useState<JsonData | null>(null);
  const [error, setError] = useState<string>('');
  const [searchText, setSearchText] = useState('');

  const handleJsonInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setJsonInput(e.target.value);
    setError('');
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
  };

  const parseJson = () => {
    try {
      if (!jsonInput.trim()) {
        setError('Please enter JSON data');
        return;
      }
      
      const parsed = JSON.parse(jsonInput);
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
    setSearchText('');
  };

  // Generate data statistics
  const dataStats = useMemo((): DataStats => {
    if (!parsedData) return { totalKeys: 0, arrayCount: 0, objectCount: 0, primitiveCount: 0, nullCount: 0 };

    const analyzeValue = (value: any): DataStats => {
      const stats = { totalKeys: 0, arrayCount: 0, objectCount: 0, primitiveCount: 0, nullCount: 0 };

      if (value === null) {
        stats.nullCount++;
      } else if (Array.isArray(value)) {
        stats.arrayCount++;
        value.forEach(item => {
          const childStats = analyzeValue(item);
          stats.totalKeys += childStats.totalKeys;
          stats.arrayCount += childStats.arrayCount;
          stats.objectCount += childStats.objectCount;
          stats.primitiveCount += childStats.primitiveCount;
          stats.nullCount += childStats.nullCount;
        });
      } else if (typeof value === 'object') {
        stats.objectCount++;
        Object.keys(value).forEach(key => {
          stats.totalKeys++;
          const childStats = analyzeValue(value[key]);
          stats.totalKeys += childStats.totalKeys;
          stats.arrayCount += childStats.arrayCount;
          stats.objectCount += childStats.objectCount;
          stats.primitiveCount += childStats.primitiveCount;
          stats.nullCount += childStats.nullCount;
        });
      } else {
        stats.primitiveCount++;
      }

      return stats;
    };

    return analyzeValue(parsedData);
  }, [parsedData]);

  // Flatten data for table view
  const flattenedData = useMemo(() => {
    if (!parsedData) return [];

    const flatten = (obj: any, prefix = ''): Array<{ key: string; value: any; type: string }> => {
      const items: Array<{ key: string; value: any; type: string }> = [];

      Object.entries(obj).forEach(([key, value]) => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        
        if (searchText && !fullKey.toLowerCase().includes(searchText.toLowerCase()) && 
            !String(value).toLowerCase().includes(searchText.toLowerCase())) {
          return;
        }

        if (value === null) {
          items.push({ key: fullKey, value: 'null', type: 'null' });
        } else if (Array.isArray(value)) {
          items.push({ key: fullKey, value: `Array(${value.length})`, type: 'array' });
          value.forEach((item, index) => {
            if (typeof item === 'object' && item !== null) {
              items.push(...flatten(item, `${fullKey}[${index}]`));
            } else {
              items.push({ 
                key: `${fullKey}[${index}]`, 
                value: String(item), 
                type: typeof item 
              });
            }
          });
        } else if (typeof value === 'object') {
          items.push({ key: fullKey, value: 'Object', type: 'object' });
          items.push(...flatten(value, fullKey));
        } else {
          items.push({ key: fullKey, value: String(value), type: typeof value });
        }
      });

      return items;
    };

    return Array.isArray(parsedData) 
      ? parsedData.map((item, index) => ({ key: `[${index}]`, value: item, type: typeof item }))
      : flatten(parsedData);
  }, [parsedData, searchText]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'string': return 'primary';
      case 'number': return 'success';
      case 'boolean': return 'warning';
      case 'object': return 'info';
      case 'array': return 'secondary';
      case 'null': return 'error';
      default: return 'default';
    }
  };

  return (
    <Paper sx={{ p: 3, height: 'auto', minHeight: 600 }}>
      <Typography variant="h5" gutterBottom color="text.primary">
        JSON Data Visualizer
      </Typography>

      {/* JSON Input Section */}
      <Box mb={3}>
        <Typography variant="h6" gutterBottom color="text.secondary">
          Paste JSON Data
        </Typography>
        <TextField
          multiline
          rows={8}
          fullWidth
          variant="outlined"
          placeholder='Paste your JSON data here... 
Example: {"name": "John", "age": 30, "skills": ["React", "TypeScript"]}'
          value={jsonInput}
          onChange={handleJsonInputChange}
          sx={{ mb: 2 }}
        />
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="contained"
            onClick={parseJson}
            startIcon={<IconifyIcon icon="mdi:file-document-outline" />}
          >
            Parse JSON
          </Button>
          <Button
            variant="outlined"
            onClick={clearData}
            startIcon={<IconifyIcon icon="mdi:refresh" />}
          >
            Clear
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Data Statistics Widgets */}
      {parsedData && (
        <>
          <Typography variant="h6" gutterBottom color="text.secondary">
            Data Overview
          </Typography>
          
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <IconifyIcon icon="mdi:key" style={{ fontSize: 24, color: '#1976d2' }} />
                  <Typography variant="h4" component="div" sx={{ mt: 1 }}>
                    {dataStats.totalKeys}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Keys
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <IconifyIcon icon="mdi:code-braces" style={{ fontSize: 24, color: '#2e7d32' }} />
                  <Typography variant="h4" component="div" sx={{ mt: 1 }}>
                    {dataStats.objectCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Objects
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <IconifyIcon icon="mdi:code-brackets" style={{ fontSize: 24, color: '#ed6c02' }} />
                  <Typography variant="h4" component="div" sx={{ mt: 1 }}>
                    {dataStats.arrayCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Arrays
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <IconifyIcon icon="mdi:format-text" style={{ fontSize: 24, color: '#9c27b0' }} />
                  <Typography variant="h4" component="div" sx={{ mt: 1 }}>
                    {dataStats.primitiveCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Primitives
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <IconifyIcon icon="mdi:null" style={{ fontSize: 24, color: '#d32f2f' }} />
                  <Typography variant="h4" component="div" sx={{ mt: 1 }}>
                    {dataStats.nullCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Null Values
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Divider sx={{ mb: 3 }} />

          {/* Search and Data Table */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 2 }}
          >
            <Typography variant="h6" color="text.secondary">
              Data Structure ({flattenedData.length} items)
            </Typography>

            <TextField
              variant="filled"
              size="small"
              placeholder="Search keys or values..."
              value={searchText}
              onChange={handleSearchChange}
              sx={{ width: { xs: '100%', sm: 300 } }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconifyIcon icon="prime:search" />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>

          <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Key Path</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Value</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {flattenedData.length > 0 ? (
                  flattenedData.map((item, index) => (
                    <TableRow key={index} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                        {item.key}
                      </TableCell>
                      <TableCell sx={{ 
                        maxWidth: 300, 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {String(item.value)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={item.type}
                          size="small"
                          color={getTypeColor(item.type) as any}
                          variant="outlined"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                      {searchText ? 'No matching data found' : 'No data to display'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Raw JSON Display */}
          <Box mt={3}>
            <Typography variant="h6" gutterBottom color="text.secondary">
              Formatted JSON
            </Typography>
            <Paper 
              sx={{ 
                p: 2, 
                backgroundColor: '#f5f5f5', 
                maxHeight: 300, 
                overflow: 'auto' 
              }}
            >
              <pre style={{ 
                margin: 0, 
                fontFamily: 'monospace', 
                fontSize: '0.875rem',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {JSON.stringify(parsedData, null, 2)}
              </pre>
            </Paper>
          </Box>
        </>
      )}
    </Paper>
  );
};

export default JsonDataVisualizer;
