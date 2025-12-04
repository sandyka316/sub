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
  Chip,
  Stack,
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/router'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import MapIcon from '@mui/icons-material/Map'
import CategoryIcon from '@mui/icons-material/Category'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import { BreakpointsContext } from 'contexts/breakpoints'
import axios from 'axios'

interface TourismCategory {
  id: number
  name: string
}

interface HeritageFile {
  id: string
  name: string
  link: string
  fileType: string
}

interface HeritageItem {
  id: string
  address: string
  latitude: string
  longitude: string
  nameIndonesia: string
  nameInggris: string
  descriptionIndonesia: string
  desctiptionInggris: string
  tourismCategory: TourismCategory[]
  touristDestinationFiles: HeritageFile[]
}

interface HeritageResponse {
  status: {
    code: number
    message: string
  }
  data: {
    currentPage: number
    data: HeritageItem[]
    lastPage: number
    total: number
  }
}

const TourHeritageDetail: React.FC = () => {
  const router = useRouter()
  const { id } = router.query
  const { downSm } = React.useContext(BreakpointsContext)
  const [selectedImage, setSelectedImage] = React.useState<string>('')

  const { data: heritageData, isLoading } = useQuery<HeritageItem | null>({
    queryKey: ['heritage-detail', id],
    queryFn: async () => {
      if (!id) return null

      let currentPage = 1
      let found: HeritageItem | null = null

      while (!found && currentPage <= 10) {
        const response = await axios.get<HeritageResponse>(
          `https://tourism.surabaya.go.id/api/kominfo/destination?page=${currentPage}&perPage=50`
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
    if (heritageData?.touristDestinationFiles) {
      const thumbnail = heritageData.touristDestinationFiles.find((file) => file.fileType === 'thumbnail')
      if (thumbnail) {
        setSelectedImage(thumbnail.link)
      } else if (heritageData.touristDestinationFiles.length > 0) {
        setSelectedImage(heritageData.touristDestinationFiles[0].link)
      }
    }
  }, [heritageData])

  const handleBack = () => {
    // Kembali ke tab heritage yang benar
    router.push('/id/tour?tab=heritage')
  }

  const handleOpenMap = () => {
    if (heritageData) {
      const url = `https://www.google.com/maps?q=${heritageData.latitude},${heritageData.longitude}`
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

  if (!heritageData) {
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
              Destinasi Tidak Ditemukan
            </Typography>
            <Typography variant="body1" sx={{ mb: 3, color: '#666666' }}>
              Destinasi wisata yang Anda cari tidak tersedia atau sudah dihapus.
            </Typography>
            <Button variant="contained" onClick={handleBack} startIcon={<ArrowBackIcon />} size="large">
              Kembali ke Daftar Heritage
            </Button>
          </Box>
        </Container>
      </Box>
    )
  }

  const allImages = heritageData.touristDestinationFiles || []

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
            Heritage
          </Link>
          <Typography sx={{ color: '#006462', fontWeight: 500 }}>{heritageData.nameIndonesia}</Typography>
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
                  alt={heritageData.nameIndonesia}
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
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <AccountBalanceIcon sx={{ fontSize: 32, color: '#006462', mt: 0.5 }} />
                <Box>
                  <Typography variant={downSm ? 'h5' : 'h4'} sx={{ fontWeight: 700, color: '#1A1A1A', mb: 1.5 }}>
                    {heritageData.nameIndonesia}
                  </Typography>

                  {/* Categories */}
                  {heritageData.tourismCategory && heritageData.tourismCategory.length > 0 && (
                    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                      {heritageData.tourismCategory.map((cat) => (
                        <Chip
                          key={cat.id}
                          icon={<CategoryIcon sx={{ fontSize: 16 }} />}
                          label={cat.name}
                          size="small"
                          sx={{
                            backgroundColor: '#E8F5E9',
                            color: '#2E7D32',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                            '& .MuiChip-icon': { color: '#43A047' },
                          }}
                        />
                      ))}
                    </Stack>
                  )}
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
                    {heritageData.address}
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

            {/* Description Card - SCROLLABLE */}
            {heritageData.descriptionIndonesia && (
              <Card elevation={2} sx={{ p: 3, borderRadius: 3, backgroundColor: '#FFFFFF' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1A1A1A', fontSize: '1.15rem' }}>
                  Tentang Destinasi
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
                    {heritageData.descriptionIndonesia}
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

export default memo(TourHeritageDetail)