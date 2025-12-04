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
  Chip,
  Card,
  CardMedia,
  ImageList,
  ImageListItem,
  Divider,
  Stack,
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/router'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import MapIcon from '@mui/icons-material/Map'
import PhoneIcon from '@mui/icons-material/Phone'
import LanguageIcon from '@mui/icons-material/Language'
import StarIcon from '@mui/icons-material/Star'
import HotelIcon from '@mui/icons-material/Hotel'
import { BreakpointsContext } from 'contexts/breakpoints'
import axios from 'axios'

interface HotelFile {
  id: string
  name: string
  link: string
  fileType: string
}

interface HotelCategory {
  id: number
  starNumber: number
  starNumberName: string
}

interface HotelItem {
  id: string
  name: string
  address: string
  latitude: string
  longitude: string
  websiteLink: string
  phoneNumber: string
  description: string
  hotelFiles: HotelFile[]
  hotelCategory: HotelCategory
}

interface HotelResponse {
  status: {
    code: number
    message: string
  }
  data: {
    currentPage: number
    data: HotelItem[]
    lastPage: number
    total: number
  }
}

const TourHotelDetail: React.FC = () => {
  const router = useRouter()
  const { id } = router.query
  const { downSm } = React.useContext(BreakpointsContext)
  const [selectedImage, setSelectedImage] = React.useState<string>('')

  const { data: hotelData, isLoading } = useQuery<HotelItem | null>({
    queryKey: ['hotel-detail', id],
    queryFn: async () => {
      if (!id) return null

      let currentPage = 1
      let found: HotelItem | null = null

      while (!found && currentPage <= 20) {
        const response = await axios.get<HotelResponse>(
          `https://tourism.surabaya.go.id/api/kominfo/hotel?page=${currentPage}&perPage=100`
        )

        if (response.data?.data?.data) {
          found = response.data.data.data.find((hotel) => hotel.id === id) || null
        }

        if (found || !response.data?.data?.data?.length) break
        currentPage++
      }

      return found
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })

  React.useEffect(() => {
    if (hotelData?.hotelFiles) {
      const thumbnail = hotelData.hotelFiles.find((file) => file.fileType === 'thumbnail')
      if (thumbnail) {
        setSelectedImage(thumbnail.link)
      } else if (hotelData.hotelFiles.length > 0) {
        setSelectedImage(hotelData.hotelFiles[0].link)
      }
    }
  }, [hotelData])

  const handleBack = () => {
    // Kembali ke tab hotel yang benar
    router.push('/id/tour?tab=hotel')
  }

  const handleOpenMap = () => {
    if (hotelData) {
      const url = `https://www.google.com/maps?q=${hotelData.latitude},${hotelData.longitude}`
      window.open(url, '_blank')
    }
  }

  const handleOpenWebsite = () => {
    if (hotelData?.websiteLink) {
      window.open(hotelData.websiteLink, '_blank')
    }
  }

  const handleCall = () => {
    if (hotelData?.phoneNumber) {
      const formattedNumber = hotelData.phoneNumber.startsWith('62')
        ? `+${hotelData.phoneNumber}`
        : hotelData.phoneNumber
      window.location.href = `tel:${formattedNumber}`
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

  if (!hotelData) {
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
              Hotel Tidak Ditemukan
            </Typography>
            <Typography variant="body1" sx={{ mb: 3, color: '#666666' }}>
              Hotel yang Anda cari tidak tersedia atau sudah dihapus.
            </Typography>
            <Button variant="contained" onClick={handleBack} startIcon={<ArrowBackIcon />} size="large">
              Kembali ke Daftar Hotel
            </Button>
          </Box>
        </Container>
      </Box>
    )
  }

  const allImages = hotelData.hotelFiles || []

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
            Hotel
          </Link>
          <Typography sx={{ color: '#006462', fontWeight: 500 }}>{hotelData.name}</Typography>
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
          {/* Left Column - Images */}
          <Grid item xs={12} md={6}>
            {/* Main Image Card */}
            {selectedImage && (
              <Card
                elevation={3}
                sx={{
                  mb: 2,
                  borderRadius: 3,
                  overflow: 'hidden',
                  border: '1px solid rgba(0,0,0,0.08)',
                }}
              >
                <CardMedia
                  component="img"
                  image={selectedImage}
                  alt={hotelData.name}
                  sx={{
                    width: '100%',
                    height: downSm ? 300 : 450,
                    objectFit: 'cover',
                  }}
                />
              </Card>
            )}

            {/* Image Gallery */}
            {allImages.length > 1 && (
              <ImageList cols={downSm ? 3 : 4} gap={8}>
                {allImages.map((file) => (
                  <ImageListItem
                    key={file.id}
                    onClick={() => setSelectedImage(file.link)}
                    sx={{
                      cursor: 'pointer',
                      border: selectedImage === file.link ? '3px solid #006462' : '1px solid #E0E0E0',
                      borderRadius: 2,
                      overflow: 'hidden',
                      transition: 'all 0.2s',
                      '&:hover': {
                        opacity: 0.85,
                        transform: 'scale(1.02)',
                      },
                    }}
                  >
                    <img
                      src={file.link}
                      alt={file.name}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </ImageListItem>
                ))}
              </ImageList>
            )}
          </Grid>

          {/* Right Column - Info */}
          <Grid item xs={12} md={6}>
            {/* Hotel Name & Rating Card */}
            <Card elevation={2} sx={{ p: 3, mb: 2, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
              <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ mb: 2 }}>
                <HotelIcon sx={{ fontSize: 32, color: '#006462' }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant={downSm ? 'h5' : 'h4'} sx={{ fontWeight: 700, color: '#1A1A1A', mb: 1 }}>
                    {hotelData.name}
                  </Typography>
                  <Chip
                    icon={<StarIcon sx={{ fontSize: 18 }} />}
                    label={hotelData.hotelCategory.starNumberName}
                    sx={{
                      backgroundColor: '#FFF3E0',
                      color: '#E65100',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      '& .MuiChip-icon': { color: '#FF6F00' },
                    }}
                  />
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
                    sx={{ display: 'block', mb: 0.5, color: '#666666', fontWeight: 600, textTransform: 'uppercase' }}
                  >
                    Alamat
                  </Typography>
                  <Typography variant="body1" sx={{ fontSize: '0.95rem', fontWeight: 500, color: '#1A1A1A', lineHeight: 1.7 }}>
                    {hotelData.address}
                  </Typography>
                </Box>
              </Stack>
            </Card>

            {/* Contact Info Card */}
            <Card elevation={2} sx={{ p: 2.5, mb: 2, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
              {/* Phone */}
              {hotelData.phoneNumber && (
                <>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <PhoneIcon sx={{ fontSize: 22, color: '#006462' }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="caption"
                        sx={{ display: 'block', mb: 0.3, color: '#666666', fontWeight: 600, textTransform: 'uppercase' }}
                      >
                        Telepon
                      </Typography>
                      <Typography variant="body1" sx={{ fontSize: '1rem', fontWeight: 600, color: '#1A1A1A' }}>
                        {hotelData.phoneNumber.replace('62', '0')}
                      </Typography>
                    </Box>
                  </Stack>

                  {hotelData.websiteLink && <Divider sx={{ my: 2 }} />}
                </>
              )}

              {/* Website */}
              {hotelData.websiteLink && (
                <Stack direction="row" spacing={2} alignItems="center">
                  <LanguageIcon sx={{ fontSize: 22, color: '#006462' }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="caption"
                      sx={{ display: 'block', mb: 0.3, color: '#666666', fontWeight: 600, textTransform: 'uppercase' }}
                    >
                      Website
                    </Typography>
                    <Link
                      href={hotelData.websiteLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        color: '#006462',
                        textDecoration: 'underline',
                        '&:hover': { color: '#004d4b' },
                      }}
                    >
                      Kunjungi Website Hotel
                    </Link>
                  </Box>
                </Stack>
              )}
            </Card>

            {/* Action Buttons */}
            <Stack spacing={2} sx={{ mb: 3 }}>
              <Button
                variant="contained"
                startIcon={<MapIcon />}
                onClick={handleOpenMap}
                size="large"
                fullWidth
                sx={{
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

              <Stack direction={downSm ? 'column' : 'row'} spacing={2}>
                {hotelData.websiteLink && (
                  <Button
                    variant="outlined"
                    startIcon={<LanguageIcon />}
                    onClick={handleOpenWebsite}
                    size="large"
                    fullWidth
                    sx={{
                      py: 1.5,
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      textTransform: 'none',
                      borderRadius: 2,
                      color: '#006462',
                      borderColor: '#006462',
                      '&:hover': { borderColor: '#004d4b', backgroundColor: 'rgba(0, 100, 98, 0.04)' },
                    }}
                  >
                    Buka Website
                  </Button>
                )}

                {hotelData.phoneNumber && (
                  <Button
                    variant="outlined"
                    startIcon={<PhoneIcon />}
                    onClick={handleCall}
                    size="large"
                    fullWidth
                    sx={{
                      py: 1.5,
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      textTransform: 'none',
                      borderRadius: 2,
                      color: '#2E7D32',
                      borderColor: '#2E7D32',
                      '&:hover': { borderColor: '#1B5E20', backgroundColor: 'rgba(46, 125, 50, 0.04)' },
                    }}
                  >
                    Hubungi Hotel
                  </Button>
                )}
              </Stack>
            </Stack>

            {/* Description Card */}
            {hotelData.description && (
              <Card elevation={2} sx={{ p: 3, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1A1A1A', fontSize: '1.15rem' }}>
                  Tentang Hotel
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
                    {hotelData.description}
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

export default memo(TourHotelDetail)