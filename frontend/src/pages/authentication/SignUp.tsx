import { useState, ChangeEvent, FormEvent } from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Grid';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconifyIcon from 'components/base/IconifyIcon';
import Image from 'components/base/Image';
import Logo from 'assets/images/Logo.png';
import paths from 'routes/paths';
import axios from 'axios';

interface User {
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const SignUp = () => {
  const [user, setUser] = useState<User>({
    firstName: '',
    lastName: '',
    email: '',
    countryCode: '+1',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAlert(null);

    // Map frontend camelCase to backend snake_case
    const payload = {
      first_name: user.firstName,
      last_name: user.lastName,
      email: user.email,
      country_code: user.countryCode,
      phone: user.phone,
      password: user.password,
      confirm_password: user.confirmPassword,
    };

    try {
      const response = await axios.post('http://localhost:8000/api/accounts/signup/', payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.status === 201 || response.status === 200) {
        setAlert({ type: 'success', message: 'Registration successful!' });
        setUser({
          firstName: '',
          lastName: '',
          email: '',
          countryCode: '+1',
          phone: '',
          password: '',
          confirmPassword: '',
        });
      } else {
        setAlert({ type: 'error', message: 'Registration failed. Please try again.' });
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const msg =
          error.response?.data?.message || JSON.stringify(error.response?.data) || 'Registration failed. Please check your details.';
        setAlert({ type: 'error', message: msg });
      } else {
        setAlert({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
      }
    }
  };

  const countryCodes = [
    { value: '+1', label: '+1 (US/CA)' },
    { value: '+44', label: '+44 (UK)' },
    { value: '+91', label: '+91 (IN)' },
    { value: '+61', label: '+61 (AU)' },
    { value: '+49', label: '+49 (DE)' },
    { value: '+33', label: '+33 (FR)' },
    { value: '+81', label: '+81 (JP)' },
    { value: '+86', label: '+86 (CN)' },
  ];

  return (
    <Stack mx="auto" direction="column" alignItems="center" width={1} maxWidth={450} spacing={2.5} mt={6} mb={12}>
      <ButtonBase LinkComponent={Link} href="/" disableRipple sx={{ mb: 4 }}>
        <Image src={Logo} alt="logo" height={92} width={92} />
      </ButtonBase>

      <Typography variant="h3" fontWeight={600} textAlign="center" mb={3}>
        Sign Up
      </Typography>

      <Stack spacing={2.5} width={1}>
        <Button
          variant="contained"
          color="secondary"
          size="large"
          fullWidth
          startIcon={<IconifyIcon icon="logos:google-icon" />}
          sx={{ bgcolor: 'info.main', '&:hover': { bgcolor: 'info.main' } }}
        >
          Continue with Google
        </Button>
      </Stack>

      <Divider sx={{ my: 4 }}>Or</Divider>

      <Box component="form" onSubmit={handleSubmit} width={1}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              id="firstName"
              name="firstName"
              type="text"
              color="secondary"
              label="First Name"
              value={user.firstName}
              onChange={handleInputChange}
              variant="filled"
              placeholder="John"
              autoComplete="given-name"
              fullWidth
              autoFocus
              required
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              id="lastName"
              name="lastName"
              type="text"
              color="secondary"
              label="Last Name"
              value={user.lastName}
              onChange={handleInputChange}
              variant="filled"
              placeholder="Doe"
              autoComplete="family-name"
              fullWidth
              required
            />
          </Grid>
        </Grid>

        <TextField
          id="email"
          name="email"
          type="email"
          color="secondary"
          label="Email Address"
          value={user.email}
          onChange={handleInputChange}
          variant="filled"
          placeholder="mail@example.com"
          autoComplete="email"
          sx={{ mt: 6 }}
          fullWidth
          required
        />

        <Grid container spacing={1} sx={{ mt: 6 }}>
          <Grid item xs={4}>
            <TextField
              id="countryCode"
              name="countryCode"
              select
              color="secondary"
              label="Country Code"
              value={user.countryCode}
              onChange={handleInputChange}
              variant="filled"
              fullWidth
              required
              sx={{
                '& .MuiFilledInput-root': { minHeight: '40px', paddingTop: '0px', paddingBottom: '0px' },
                '& .MuiInputLabel-root': { lineHeight: '1.2' },
              }}
            >
              {countryCodes.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={8}>
            <TextField
              id="phone"
              name="phone"
              type="tel"
              color="secondary"
              label="Phone Number"
              value={user.phone}
              onChange={handleInputChange}
              variant="filled"
              placeholder="123-456-7890"
              fullWidth
              required
              sx={{ '& .MuiFilledInput-root': { minHeight: '40px', paddingTop: '8px', paddingBottom: '8px' } }}
            />
          </Grid>
        </Grid>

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
          autoComplete="new-password"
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

        <TextField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          color="secondary"
          type={showConfirmPassword ? 'text' : 'password'}
          value={user.confirmPassword}
          onChange={handleInputChange}
          variant="filled"
          placeholder="Confirm your password"
          autoComplete="new-password"
          sx={{ mt: 6 }}
          fullWidth
          required
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="toggle confirm password visibility"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  edge="end"
                >
                  <IconifyIcon icon={showConfirmPassword ? 'mdi:visibility' : 'mdi:visibility-off'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <FormControlLabel
          control={<Checkbox id="checkbox" name="checkbox" size="large" color="primary" />}
          label={
            <Typography variant="body2">
              By creating an account you agree to the{' '}
              <Link href="#!" sx={{ textDecoration: 'underline' }}>
                terms of use
              </Link>{' '}
              and{' '}
              <Link href="#!" sx={{ textDecoration: 'underline' }}>
                privacy policy
              </Link>
              .
            </Typography>
          }
          sx={{ mt: 2.5, ml: -0.75, alignItems: 'flex-start', '& .MuiCheckbox-root': { mt: -0.75 } }}
        />

        <Button type="submit" variant="contained" size="large" sx={{ mt: 6 }} fullWidth>
          Create Account
        </Button>
      </Box>

      {/* Snackbar for success/error */}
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

      <Typography mt={4} textAlign="center" variant="body2" letterSpacing={0.25}>
        Already have an account?{' '}
        <Link href={paths.signin} color="primary.main" fontWeight={600}>
          Sign in
        </Link>
      </Typography>
    </Stack>
  );
};

export default SignUp;
