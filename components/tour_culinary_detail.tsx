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
  ImageList,
  ImageListItem,
  Stack,
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/router'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import MapIcon from '@mui/icons-material/Map'
import RestaurantIcon from '@mui/icons-material/Restaurant'
import { BreakpointsContext } from 'contexts/breakpoints'
import axios from 'axios'

interface CulinaryFile {
  id: string
  name: string
  link: string
  fileType: string
}

interface CulinaryItem {
  id: string
  name: string
  address: string
  latitude: string
  longitude: string
  culinaryFiles: CulinaryFile[]
}

interface CulinaryResponse {
  status: {
    code: number
    message: string
  }
  data: {
    currentPage: number
    data: CulinaryItem[]
    lastPage: number
    total: number
  }
}

const TourCulinaryDetail: React.FC = () => {
  const router = useRouter()
  const { id } = router.query
  const { downSm } = React.useContext(BreakpointsContext)
  const [selectedImage, setSelectedImage] = React.useState<string>('')

  const { data: culinaryData, isLoading } = useQuery<CulinaryItem | null>({
    queryKey: ['culinary-detail', id],
    queryFn: async () => {
      if (!id) return null

      let currentPage = 1
      let found: CulinaryItem | null = null

      while (!found && currentPage <= 10) {
        const response = await axios.get<CulinaryResponse>(
          `https://tourism.surabaya.go.id/api/kominfo/culinary?page=${currentPage}&perPage=50`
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

  React.useEffect(() => {
    if (culinaryData?.culinaryFiles) {
      const thumbnail = culinaryData.culinaryFiles.find((file) => file.fileType === 'thumbnail')
      if (thumbnail) {
        setSelectedImage(thumbnail.link)
      } else if (culinaryData.culinaryFiles.length > 0) {
        setSelectedImage(culinaryData.culinaryFiles[0].link)
      }
    }
  }, [culinaryData])

  const handleBack = () => {
    // Kembali ke tab kuliner yang benar
    router.push('/id/tour?tab=culinary')
  }

  const handleOpenMap = () => {
    if (culinaryData) {
      const url = `https://www.google.com/maps?q=${culinaryData.latitude},${culinaryData.longitude}`
      window.open(url, '_blank')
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

  if (!culinaryData) {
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
              Kuliner Tidak Ditemukan
            </Typography>
            <Typography variant="body1" sx={{ mb: 3, color: '#666666' }}>
              Kuliner yang Anda cari tidak tersedia atau sudah dihapus.
            </Typography>
            <Button variant="contained" onClick={handleBack} startIcon={<ArrowBackIcon />} size="large">
              Kembali ke Daftar Kuliner
            </Button>
          </Box>
        </Container>
      </Box>
    )
  }

  const allImages = culinaryData.culinaryFiles || []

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
            Kuliner
          </Link>
          <Typography sx={{ color: '#006462', fontWeight: 500 }}>{culinaryData.name}</Typography>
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
                  alt={culinaryData.name}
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
            {/* Title Card */}
            <Card elevation={2} sx={{ p: 3, mb: 2, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <RestaurantIcon sx={{ fontSize: 32, color: '#006462' }} />
                <Typography variant={downSm ? 'h5' : 'h4'} sx={{ fontWeight: 700, color: '#1A1A1A' }}>
                  {culinaryData.name}
                </Typography>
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
                    Alamat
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
                    {culinaryData.address}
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

            {/* Info Card */}
            <Card
              elevation={2}
              sx={{
                p: 3,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #006462 0%, #004d4b 100%)',
                color: '#FFFFFF',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, fontSize: '1.15rem' }}>
                🍽️ Nikmati Kuliner Surabaya
              </Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.7, opacity: 0.95 }}>
                Jelajahi cita rasa khas Kota Pahlawan dengan berbagai pilihan kuliner yang menggugah selera dan siap
                memanjakan lidah Anda!
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  )
}

export default memo(TourCulinaryDetail)