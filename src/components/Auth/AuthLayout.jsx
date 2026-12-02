import Box from '@mui/material/Box'

function AuthLayout({ children }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        px: 2,
        pb: 3,
        alignItems: 'center',
        justifyContent: 'flex-start',
        background:
          'url("https://res.cloudinary.com/dwwmhkhgy/image/upload/v1762677562/card_covers/ts6wcf6zivgotfzw6i3s.jpg")',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        boxShadow: 'inset 0 0 0 2000px rgba(0, 0, 0, 0.2)',
      }}
    >
      {children}
    </Box>
  )
}

export default AuthLayout
