import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import Badge from '@mui/material/Badge'
import InputBase from '@mui/material/InputBase'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import SearchIcon from '@mui/icons-material/Search'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import LightModeIcon from '@mui/icons-material/LightMode'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import { useCart } from '../store/cartContext'
import { useTheme } from '../store/themeContext'

const navLinks = [
  { to: '/catalog?cat=book', label: 'Книги' },
  { to: '/catalog?cat=course', label: 'Курсы' },
  { to: '/catalog?cat=training', label: 'Тренинги' },
]

export default function Header() {
  const { count, toggleCart } = useCart()
  const { theme, toggle } = useTheme()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (q) {
      navigate(`/catalog?q=${encodeURIComponent(q)}`)
      setQuery('')
    }
  }

  return (
    <AppBar position="sticky" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Toolbar
        sx={{
          maxWidth: 1280,
          mx: 'auto',
          width: '100%',
          px: { xs: 2, sm: 3 },
          gap: 1,
          minHeight: { xs: 56, sm: 64 },
        }}
        disableGutters
      >
        <Typography
          component={Link}
          to="/"
          variant="h6"
          sx={{ fontWeight: 800, textDecoration: 'none', color: 'text.primary', mr: 2, flexShrink: 0, letterSpacing: '-0.01em' }}
        >
          Знания
        </Typography>

        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
          {navLinks.map(l => (
            <Button
              key={l.to}
              component={Link}
              to={l.to}
              color="inherit"
              size="small"
              sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
            >
              {l.label}
            </Button>
          ))}
        </Box>

        <Box
          component="form"
          onSubmit={handleSearch}
          sx={{
            ml: 'auto',
            display: { xs: 'none', sm: 'flex' },
            alignItems: 'center',
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            px: 1.5,
            py: 0.25,
            bgcolor: 'background.paper',
          }}
        >
          <InputBase
            placeholder="Поиск..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            sx={{ fontSize: 14, width: 200 }}
          />
          <IconButton type="submit" size="small" edge="end">
            <SearchIcon fontSize="small" />
          </IconButton>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', ml: { xs: 'auto', sm: 0 } }}>
          <IconButton onClick={toggle} color="inherit" size="small" aria-label="Переключить тему">
            {theme === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </IconButton>
          <IconButton onClick={toggleCart} color="inherit" size="small" aria-label="Корзина">
            <Badge badgeContent={count > 0 ? count : undefined} color="primary" max={9}>
              <ShoppingBagOutlinedIcon fontSize="small" />
            </Badge>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  )
}
