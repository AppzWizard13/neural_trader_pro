import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ButtonBase from '@mui/material/ButtonBase';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconifyIcon from 'components/base/IconifyIcon';
import Image from 'components/base/Image';
import Logo from 'assets/images/Logo.png';
import paths from 'routes/paths';
import axios from 'axios';

interface User {
  phone: string;
  password: string;
}

interface AlertState {
  type: 'success' | 'error';
  message: string;
}

const SignIn = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User>({ phone: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [loading, setLoading] = useState(true); // for initial token check

  useEffect(() => {
    const checkTokens = async () => {
      const accessToken = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');

      if (accessToken && refreshToken) {
        try {
          const response = await axios.post('http://localhost:8000/api/accounts/token/refresh/', {
            refresh: refreshToken,
          });

          if (response.status === 200 && response.data.access) {
            localStorage.setItem('accessToken', response.data.access);
            navigate(paths.dashboard); // Navigate to dashboard if refresh successful
            return;
          }
        } catch (err) {
          console.log('Token refresh failed', err);
        }
      }

      setLoading(false); // show login form if no tokens or refresh failed
    };

    checkTokens();
  }, [navigate]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAlert(null);

    try {
      const response = await axios.post('http://localhost:8000/api/accounts/login/', user, {
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.status === 200) {
        localStorage.setItem('accessToken', response.data.tokens.access);
        localStorage.setItem('refreshToken', response.data.tokens.refresh);

        setAlert({ type: 'success', message: 'Login successful!' });
        setUser({ phone: '', password: '' });

        navigate(paths.dashboard); // Navigate to dashboard after login
      } else {
        setAlert({ type: 'error', message: 'Login failed. Please check your credentials.' });
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const msg =
          error.response?.data?.detail ||
          JSON.stringify(error.response?.data) ||
          'Login failed. Please check your credentials.';
        setAlert({ type: 'error', message: msg });
      } else {
        setAlert({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
      }
    }
  };

  if (loading) {
    return (
      <Stack mx="auto" alignItems="center" mt={10}>
        <Typography variant="h4">Checking authentication...</Typography>
      </Stack>
    );
  }

  return (
    <Stack mx="auto" direction="column" alignItems="center" width={1} maxWidth={450}>
      <ButtonBase LinkComponent={Link} href="/" sx={{ mt: 6 }} disableRipple>
        <Image src={Logo} alt="logo" height={92} width={92} />
      </ButtonBase>

      <Typography mt={4} variant="h2" fontWeight={600}>
        Sign In
      </Typography>

      {alert && (
        <Snackbar
          open={true}
          autoHideDuration={4000}
          onClose={() => setAlert(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert onClose={() => setAlert(null)} severity={alert.type} sx={{ width: '100%' }}>
            {alert.message}
          </Alert>
        </Snackbar>
      )}

      <Stack mt={6} spacing={2.5} width={1}>
        <Button
          variant="contained"
          color="secondary"
          size="large"
          fullWidth
          startIcon={<IconifyIcon icon="logos:google-icon" />}
          sx={{ bgcolor: 'info.main', '&:hover': { bgcolor: 'info.main' } }}
        >
          Google
        </Button>
      </Stack>

      <Divider sx={{ my: 4.5 }}>Or</Divider>

      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          id="phone"
          name="phone"
          type="tel"
          color="secondary"
          label="Phone Number"
          value={user.phone}
          onChange={handleInputChange}
          variant="filled"
          placeholder="+91 9876543210"
          fullWidth
          autoFocus
          required
        />
        <TextField
          id="password"
          name="password"
          label="Password"
          color="secondary"
          type={showPassword ? 'text' : 'password'}
          value={user.password}
          onChange={handleInputChange}
          variant="filled"
          placeholder="Min. 8 characters"
          sx={{ mt: 6 }}
          fullWidth
          required
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="toggle password visibility"
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                >
                  <IconifyIcon icon={showPassword ? 'mdi:visibility' : 'mdi:visibility-off'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Stack mt={1.5} alignItems="center" justifyContent="space-between">
          <FormControlLabel
            control={<Checkbox id="checkbox" name="checkbox" size="large" color="primary" />}
            label="Remember me"
            sx={{ ml: -0.75 }}
          />
          <Link href={paths.resetPassword} fontSize="body2.fontSize" fontWeight={600}>
            Reset password?
          </Link>
        </Stack>

        <Button type="submit" variant="contained" size="large" sx={{ mt: 3 }} fullWidth>
          Sign In
        </Button>
      </Box>

      <Typography mt={4} pb={12} variant="body2" textAlign="center" letterSpacing={0.25}>
        Don’t have an account yet?{' '}
        <Link href={paths.signup} color="primary.main" fontWeight={600}>
          New Account
        </Link>
      </Typography>
    </Stack>
  );
};

export default SignIn;
