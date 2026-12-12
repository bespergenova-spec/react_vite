import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import MuiLink from '@mui/material/Link'
import Divider from '@mui/material/Divider'

const sections = [
  {
    title: 'Каталог',
    links: [
      { to: '/catalog?cat=book', label: 'Книги' },
      { to: '/catalog?cat=course', label: 'Курсы' },
      { to: '/catalog?cat=training', label: 'Тренинги' },
    ],
  },
  {
    title: 'Компания',
    links: [
      { to: '#', label: 'О нас' },
      { to: '#', label: 'Блог' },
      { to: '#', label: 'Контакты' },
    ],
  },
  {
    title: 'Поддержка',
    links: [
      { to: '#', label: 'Оплата и доставка' },
      { to: '#', label: 'Возврат' },
      { to: '#', label: 'FAQ' },
    ],
  },
]

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider', mt: 'auto' }}>
      <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 } }}>
        <Grid container spacing={4} sx={{ py: { xs: 5, sm: 6 } }}>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" fontWeight={800} gutterBottom>Знания</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 280, lineHeight: 1.7 }}>
              Книги, курсы и тренинги для тех, кто хочет расти — профессионально и лично.
            </Typography>
          </Grid>
          {sections.map(s => (
            <Grid item xs={6} sm={4} md={3} key={s.title}>
              <Typography
                variant="overline"
                color="text.secondary"
                fontWeight={600}
                display="block"
                gutterBottom
              >
                {s.title}
              </Typography>
              <Box
                component="ul"
                sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 1 }}
              >
                {s.links.map(l => (
                  <li key={l.label}>
                    <MuiLink
                      component={Link}
                      to={l.to}
                      color="text.primary"
                      underline="hover"
                      variant="body2"
                    >
                      {l.label}
                    </MuiLink>
                  </li>
                ))}
              </Box>
            </Grid>
          ))}
        </Grid>
        <Divider />
        <Box
          sx={{
            py: 2.5,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            © 2025 Знания. Все права защищены.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <MuiLink href="#" variant="caption" color="text.secondary" underline="hover">
              Политика конфиденциальности
            </MuiLink>
            <MuiLink href="#" variant="caption" color="text.secondary" underline="hover">
              Оферта
            </MuiLink>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
