import React, { useState, memo, useEffect } from 'react'
import { Box, Container, Tabs, Tab, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { useRouter } from 'next/router'
import RestaurantIcon from '@mui/icons-material/Restaurant'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import HotelIcon from '@mui/icons-material/Hotel'
import EventIcon from '@mui/icons-material/Event'
import { BreakpointsContext } from 'contexts/breakpoints'
// Gunakan salah satu opsi import berikut sesuai struktur project Anda:
// Opsi 1: Relative path (jika semua file ada di folder yang sama)
import TourCulinary from './tour_culinary'
import TourHeritage from './tour_heritage'
import TourHotel from './tour_hotel'
import TourEvent from './tour_event'
// Opsi 2: Alias @ (jika project menggunakan @ untuk src/)
// import TourCulinary from '@/components/tour_culinary'
// import TourHeritage from '@/components/tour_heritage'
// import TourHotel from '@/components/tour_hotel'
// import TourEvent from '@/components/tour_event'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props

  if (value !== index) return null

  return (
    <div
      role="tabpanel"
      id={`tour-tabpanel-${index}`}
      aria-labelledby={`tour-tab-${index}`}
      style={{ paddingTop: 24, paddingBottom: 24 }}
      {...other}
    >
      {children}
    </div>
  )
}

const StyledTabs = styled(Tabs)(({ theme }) => ({
  borderBottom: `2px solid ${theme.palette.divider}`,
  '& .MuiTabs-indicator': {
    backgroundColor: theme.palette.primary.main,
    height: 3,
  },
}))

const StyledTab = styled(Tab)(({ theme }) => ({
  textTransform: 'none',
  minWidth: 0,
  fontWeight: 600,
  fontSize: '1rem',
  marginRight: theme.spacing(4),
  color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
  '&.Mui-selected': {
    color: theme.palette.primary.main,
  },
  '&:hover': {
    color: theme.palette.primary.main,
    opacity: 1,
  },
  [theme.breakpoints.down('sm')]: {
    fontSize: '0.875rem',
    marginRight: theme.spacing(2),
  },
}))

const TourMain: React.FC = () => {
  const router = useRouter()
  const { downSm } = React.useContext(BreakpointsContext)
  const [value, setValue] = useState(0)

  const tabs = [
    { label: 'Kuliner', key: 'culinary', icon: <RestaurantIcon />, component: <TourCulinary /> },
    { label: 'Heritage', key: 'heritage', icon: <AccountBalanceIcon />, component: <TourHeritage /> },
    { label: 'Hotel', key: 'hotel', icon: <HotelIcon />, component: <TourHotel /> },
    { label: 'Event', key: 'event', icon: <EventIcon />, component: <TourEvent /> },
  ]

  // Set initial tab berdasarkan query parameter
  useEffect(() => {
    const tabParam = router.query.tab as string
    if (tabParam) {
      const tabIndex = tabs.findIndex((t) => t.key === tabParam)
      if (tabIndex !== -1) {
        setValue(tabIndex)
      }
    }
  }, [router.query.tab])

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
    // Update query parameter tanpa reload page
    const tabKey = tabs[newValue].key
    router.push(`/id/tour?tab=${tabKey}`, undefined, { shallow: true })
  }

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', mt: '-90px', pt: '90px' }}>
      {/* Background Batik - Separate Layer */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: 'url(/images/footer/bg-batik.svg)',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.5,
          zIndex: 0,
          pointerEvents: 'none',
          // Gradient mask untuk edges only
          WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,1) 80%, rgba(0,0,0,1) 100%)',
          maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,1) 80%, rgba(0,0,0,1) 100%)',
        }}
      />
      
      <Container 
        maxWidth="xl" 
        sx={{ 
          py: downSm ? 2 : 4,
          position: 'relative',
          zIndex: 1,
        }}
      >
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography
          variant={downSm ? 'h4' : 'h3'}
          sx={{
            fontWeight: 700,
            color: 'primary.main',
            mb: 1,
          }}
        >
          Wisata Surabaya
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'text.primary',
            maxWidth: 800,
            mx: 'auto',
            opacity: 0.8,
          }}
        >
          Jelajahi berbagai destinasi wisata, kuliner, akomodasi, dan event menarik di Kota Pahlawan
        </Typography>
      </Box>

      {/* Tabs Navigation */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <StyledTabs
          value={value}
          onChange={handleChange}
          variant={downSm ? 'scrollable' : 'standard'}
          scrollButtons={downSm ? 'auto' : false}
          aria-label="tour categories tabs"
        >
          {tabs.map((tab, index) => (
            <StyledTab
              key={index}
              icon={tab.icon}
              iconPosition="start"
              label={tab.label}
              id={`tour-tab-${index}`}
              aria-controls={`tour-tabpanel-${index}`}
            />
          ))}
        </StyledTabs>
      </Box>

      {/* Tab Panels */}
      {tabs.map((tab, index) => (
        <TabPanel key={index} value={value} index={index}>
          {tab.component}
        </TabPanel>
      ))}
    </Container>
    </Box>
  )
}

export default memo(TourMain)