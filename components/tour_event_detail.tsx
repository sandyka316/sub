import React, { memo } from 'react'
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Breadcrumbs,
  Link,
  CircularProgress,
  Card,
  CardMedia,
  Stack,
  Divider,
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/router'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import MapIcon from '@mui/icons-material/Map'
import PersonIcon from '@mui/icons-material/Person'
import EventIcon from '@mui/icons-material/Event'
import CelebrationIcon from '@mui/icons-material/Celebration'
import { BreakpointsContext } from 'contexts/breakpoints'
import axios from 'axios'
import { format, parseISO } from 'date-fns'
import { id as localeId } from 'date-fns/locale'

interface EventItem {
  id: string
  organizer: string
  address: string
  latitude: string
  longitude: string
  startDate: string
  endDate: string
  nameIndonesia: string
  nameInggris: string | null
  descriptionIndonesia: string
  desctiptionInggris: string | null
  eventThumbnail: string
  linkDetailEvent: string
}

interface EventResponse {
  status: {
    code: number
    message: string
  }
  data: {
    currentPage: number
    data: EventItem[]
    lastPage: number
    total: number
  }
}

const TourEventDetail: React.FC = () => {
  const router = useRouter()
  const { id } = router.query
  const { downSm } = React.useContext(BreakpointsContext)

  const { data: eventData, isLoading } = useQuery<EventItem | null>({
    queryKey: ['event-detail', id],
    queryFn: async () => {
      if (!id) return null

      let currentPage = 1
      let found: EventItem | null = null

      while (!found && currentPage <= 10) {
        const response = await axios.get<EventResponse>(
          `https://tourism.surabaya.go.id/api/kominfo/event?page=${currentPage}&perPage=50`
        )

        if (response.data?.data?.data) {
          found = response.data.data.data.find((item) => item.id === id) || null
        }

        if (found || !response.data?.data?.data?.length) break
        currentPage++
      }

      return found
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })

  const handleBack = () => {
    // Kembali ke tab event yang benar
    router.push('/id/tour?tab=event')
  }

  const handleOpenMap = () => {
    if (eventData) {
      const url = `https://www.google.com/maps?q=${eventData.latitude},${eventData.longitude}`
      window.open(url, '_blank')
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), 'd MMMM yyyy', { locale: localeId })
    } catch {
      return dateString
    }
  }

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  if (!eventData) {
    return (
      <Box 
        sx={{ 
          position: 'relative', 
          minHeight: '100vh', 
          backgroundColor: '#FFFFFF',
          '&::before': {
            content: '""',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundImage: 'url(/images/footer/bg-batik.svg)',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.08,
            zIndex: 0,
            pointerEvents: 'none',
          },
        }}
      >
        <Container maxWidth="lg" sx={{ py: 4, position: 'relative', zIndex: 1 }}>
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, color: '#D32F2F' }}>
              Event Tidak Ditemukan
            </Typography>
            <Typography variant="body1" sx={{ mb: 3, color: '#666666' }}>
              Event yang Anda cari tidak tersedia atau sudah berakhir.
            </Typography>
            <Button variant="contained" onClick={handleBack} startIcon={<ArrowBackIcon />} size="large">
              Kembali ke Daftar Event
            </Button>
          </Box>
        </Container>
      </Box>
    )
  }

  return (
    <Box 
      sx={{ 
        position: 'relative', 
        minHeight: '100vh', 
        backgroundColor: '#FFFFFF',
        // Background batik full cover dengan zoom besar
        '&::before': {
          content: '""',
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
        },
      }}
    >

      <Container maxWidth="lg" sx={{ py: downSm ? 2 : 4, position: 'relative', zIndex: 1 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 2, '& .MuiBreadcrumbs-separator': { color: '#666666' } }}>
          <Link
            underline="hover"
            onClick={() => router.push('/id')}
            sx={{ cursor: 'pointer', color: '#333333', '&:hover': { color: '#006462' } }}
          >
            Home
          </Link>
          <Link
            underline="hover"
            onClick={handleBack}
            sx={{ cursor: 'pointer', color: '#333333', '&:hover': { color: '#006462' } }}
          >
            Event
          </Link>
          <Typography sx={{ color: '#006462', fontWeight: 500 }}>{eventData.nameIndonesia}</Typography>
        </Breadcrumbs>

        {/* Back Button */}
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={{
            mb: 3,
            color: '#006462',
            borderColor: '#006462',
            '&:hover': { borderColor: '#004d4b', backgroundColor: 'rgba(0, 100, 98, 0.04)' },
          }}
        >
          Kembali
        </Button>

        <Grid container spacing={3}>
          {/* Left Column - Image */}
          <Grid item xs={12} md={6}>
            {/* Main Image Card */}
            {eventData.eventThumbnail && (
              <Card
                elevation={3}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  border: '1px solid rgba(0,0,0,0.08)',
                }}
              >
                <CardMedia
                  component="img"
                  image={eventData.eventThumbnail}
                  alt={eventData.nameIndonesia}
                  sx={{
                    width: '100%',
                    height: downSm ? 300 : 500,
                    objectFit: 'cover',
                  }}
                />
              </Card>
            )}
          </Grid>

          {/* Right Column - Info */}
          <Grid item xs={12} md={6}>
            {/* Title Card */}
            <Card elevation={2} sx={{ p: 3, mb: 2, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <CelebrationIcon sx={{ fontSize: 32, color: '#006462' }} />
                <Typography variant={downSm ? 'h5' : 'h4'} sx={{ fontWeight: 700, color: '#1A1A1A' }}>
                  {eventData.nameIndonesia}
                </Typography>
              </Stack>
            </Card>

            {/* Event Info Card */}
            <Card elevation={2} sx={{ p: 2.5, mb: 2, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
              {/* Organizer */}
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <PersonIcon sx={{ fontSize: 22, color: '#006462' }} />
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      mb: 0.3,
                      color: '#666666',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}
                  >
                    Penyelenggara
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: '#1A1A1A',
                    }}
                  >
                    {eventData.organizer}
                  </Typography>
                </Box>
              </Stack>

              <Divider sx={{ my: 2 }} />

              {/* Date */}
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <EventIcon sx={{ fontSize: 22, color: '#006462', mt: 0.2 }} />
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      mb: 0.3,
                      color: '#666666',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}
                  >
                    Tanggal Event
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: '#1A1A1A',
                      lineHeight: 1.6,
                    }}
                  >
                    {formatDate(eventData.startDate)}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      color: '#666666',
                    }}
                  >
                    sampai
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: '#1A1A1A',
                      lineHeight: 1.6,
                    }}
                  >
                    {formatDate(eventData.endDate)}
                  </Typography>
                </Box>
              </Stack>
            </Card>

            {/* Address Card */}
            <Card elevation={2} sx={{ p: 2.5, mb: 2, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <LocationOnIcon sx={{ fontSize: 24, color: '#006462', mt: 0.3 }} />
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      mb: 0.5,
                      color: '#666666',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}
                  >
                    Lokasi Event
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      fontSize: '0.95rem',
                      fontWeight: 500,
                      color: '#1A1A1A',
                      lineHeight: 1.7,
                    }}
                  >
                    {eventData.address}
                  </Typography>
                </Box>
              </Stack>
            </Card>

            {/* Action Button */}
            <Button
              variant="contained"
              startIcon={<MapIcon />}
              onClick={handleOpenMap}
              size="large"
              fullWidth
              sx={{
                mb: 3,
                backgroundColor: '#006462',
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: 2,
                '&:hover': { backgroundColor: '#004d4b' },
              }}
            >
              Lihat Lokasi di Google Maps
            </Button>

            {/* Description Card - SCROLLABLE if long */}
            {eventData.descriptionIndonesia && eventData.descriptionIndonesia.trim() !== '' && (
              <Card elevation={2} sx={{ p: 3, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1A1A1A', fontSize: '1.15rem' }}>
                  Tentang Event
                </Typography>
                <Box
                  sx={{
                    maxHeight: 300,
                    overflowY: 'auto',
                    pr: 1,
                    '&::-webkit-scrollbar': {
                      width: '6px',
                    },
                    '&::-webkit-scrollbar-track': {
                      backgroundColor: '#F0F0F0',
                      borderRadius: '10px',
                    },
                    '&::-webkit-scrollbar-thumb': {
                      backgroundColor: '#BDBDBD',
                      borderRadius: '10px',
                      '&:hover': {
                        backgroundColor: '#9E9E9E',
                      },
                    },
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      lineHeight: 1.8,
                      whiteSpace: 'pre-line',
                      color: '#333333',
                      fontSize: '0.95rem',
                    }}
                  >
                    {eventData.descriptionIndonesia}
                  </Typography>
                </Box>
              </Card>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}

export default memo(TourEventDetail)