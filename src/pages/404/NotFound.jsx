import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import HomeIcon from '@mui/icons-material/Home'
import SvgIcon from '@mui/material/SvgIcon'
import PlanetSvg from '~/assets/404/planet.svg?react'
import AstronautSvg from '~/assets/404/astronaut.svg?react'
import particles from '~/assets/404/particles.png'
import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        bgcolor: '#25344C',
        color: 'white',
      }}
    >
      <Box
        sx={{
          minHeight: '100dvh',
          px: 2,
          py: 3,
          backgroundImage: `url(${particles})`,
          backgroundSize: 'contain',
          backgroundRepeat: 'repeat',
          backgroundPosition: 'center',
          // boxShadow: 'inset 0 0 0 2000px rgba(0, 0, 0, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="h1" sx={{ fontSize: 'clamp(3rem, 15vw, 6.25rem)', fontWeight: 800 }}>
          404
        </Typography>
        <Typography
          sx={{
            fontSize: '18px !important',
            lineHeight: '25px',
            fontWeight: 400,
            maxWidth: '350px',
            textAlign: 'center',
          }}
        >
          LOST IN&nbsp;
          <Typography
            component="span"
            variant="inherit"
            sx={{
              position: 'relative',
              '&:after': {
                position: 'absolute',
                content: '""',
                borderBottom: '3px solid #fdba26',
                left: 0,
                top: '43%',
                width: '100%',
              },
            }}
          >
            &nbsp;SPACE&nbsp;
          </Typography>
          &nbsp;
          <Typography component="span" variant="inherit" sx={{ color: '#fdba26', fontWeight: 500 }}>
            HWINKDEV
          </Typography>
          ?<br />
          Hmm, looks like that page doesn&apos;t exist.
        </Typography>
        <Box
          aria-hidden="true"
          sx={{
            width: 'min(100%, 390px, 52svh)',
            position: 'relative',
            '& > svg:last-child': { display: 'block', width: '100%', height: 'auto' },
          }}
        >
          <SvgIcon
            component={AstronautSvg}
            inheritViewBox
            sx={{
              width: '13%',
              height: 'auto',
              position: 'absolute',
              top: '5%',
              right: '6%',
            }}
          />
          {/* Đoạn này nếu chỉ cần hiện file SVG mà không cần custom css bằng SX prop thì không cần dùng SvgIcon mà cứ gọi trực tiếp luôn cũng được */}
          <PlanetSvg />
        </Box>
        <Button
          component={Link}
          to="/"
          variant="outlined"
          startIcon={<HomeIcon />}
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: 'white',
            borderColor: 'white',
            '&:hover': { color: '#fdba26', borderColor: '#fdba26' },
          }}
        >
          Go Home
        </Button>
      </Box>
    </Box>
  )
}

export default NotFound
