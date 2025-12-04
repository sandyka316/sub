import React, { useState, memo } from 'react'
import { Grid, Box, Card, CardMedia, CardContent, Typography, Button, Pagination, TextField, InputAdornment, CircularProgress, Chip } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/router'
import SearchIcon from '@mui/icons-material/Search'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import { BreakpointsContext } from 'contexts/breakpoints'
import axios from 'axios'

interface TourismCategory {
  id: number
  name: string
}

interface DestinationFile {
  id: string
  name: string
  link: string
  fileType: string
}

interface HeritageItem {
  id: string
  nameIndonesia: string
  nameInggris: string | null
  address: string
  latitude: string
  longitude: string
  descriptionIndonesia: string
  tourismCategory: TourismCategory[]
  touristDestinationFiles: DestinationFile[]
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

const TourHeritage: React.FC = () => {
  const router = useRouter()
  const { downSm } = React.useContext(BreakpointsContext)
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const { data, isLoading } = useQuery<HeritageResponse>({
    queryKey: ['heritage', page],
    queryFn: async () => {
      const response = await axios.get(`https://tourism.surabaya.go.id/api/kominfo/destination?page=${page}`)
      return response.data
    },
  })

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCardClick = (id: string) => {
    router.push(`/id/tour/heritage/${id}`)
  }

  // Get unique categories
  const categories = React.useMemo(() => {
    if (!data?.data?.data) return []
    const cats = new Set<string>()
    data.data.data.forEach((item) => {
      item.tourismCategory.forEach((cat) => cats.add(cat.name))
    })
    return Array.from(cats)
  }, [data])

  const filteredData = React.useMemo(() => {
    if (!data?.data?.data) return []
    let filtered = data.data.data

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.nameIndonesia.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.address.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter((item) =>
        item.tourismCategory.some((cat) => cat.name === selectedCategory)
      )
    }

    return filtered
  }, [data, searchQuery, selectedCategory])

  const getThumbnail = (files: DestinationFile[]) => {
    const thumbnail = files.find((file) => file.fileType === 'thumbnail')
    return thumbnail?.link || '/images/placeholder.jpg'
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      {/* Search Bar */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Cari destinasi wisata berdasarkan nama atau lokasi..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{
            maxWidth: 600,
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              backgroundColor: '#FFFFFF',
              '& input': {
                color: '#000000',
                fontSize: '1rem',
                '&::placeholder': {
                  color: '#9E9E9E',
                  opacity: 1,
                },
              },
              '& fieldset': {
                borderColor: '#E0E0E0',
                borderWidth: '2px',
              },
              '&:hover fieldset': {
                borderColor: '#D4A574',
                borderWidth: '2px',
              },
              '&.Mui-focused fieldset': {
                borderColor: 'primary.main',
                borderWidth: '2px',
              },
            },
          }}
        />
      </Box>

      {/* Category Filter */}
      {categories.length > 0 && (
        <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Chip
            label="Semua"
            onClick={() => setSelectedCategory(null)}
            color={selectedCategory === null ? 'primary' : 'default'}
            sx={{
              fontWeight: selectedCategory === null ? 700 : 500,
              fontSize: '0.9rem',
              height: 38,
              backgroundColor: selectedCategory === null ? 'primary.main' : '#FFFFFF',
              color: selectedCategory === null ? '#FFFFFF' : '#000000',
              border: selectedCategory === null ? 'none' : '2px solid #E0E0E0',
              '&:hover': {
                backgroundColor: selectedCategory === null ? 'primary.dark' : '#F5F5F5',
              },
            }}
          />
          {categories.map((category) => (
            <Chip
              key={category}
              label={category}
              onClick={() => setSelectedCategory(category)}
              color={selectedCategory === category ? 'primary' : 'default'}
              sx={{
                fontWeight: selectedCategory === category ? 700 : 500,
                fontSize: '0.9rem',
                height: 38,
                backgroundColor: selectedCategory === category ? 'primary.main' : '#FFFFFF',
                color: selectedCategory === category ? '#FFFFFF' : '#000000',
                border: selectedCategory === category ? 'none' : '2px solid #E0E0E0',
                '&:hover': {
                  backgroundColor: selectedCategory === category ? 'primary.dark' : '#F5F5F5',
                },
              }}
            />
          ))}
        </Box>
      )}

      {/* Grid Cards */}
      <Grid container spacing={downSm ? 2 : 3}>
        {filteredData.map((item) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                },
                borderRadius: 2,
              }}
              onClick={() => handleCardClick(item.id)}
            >
              <CardMedia
                component="img"
                height={downSm ? '180' : '200'}
                image={getThumbnail(item.touristDestinationFiles)}
                alt={item.nameIndonesia}
                sx={{
                  objectFit: 'cover',
                }}
              />
              <CardContent sx={{ flexGrow: 1, p: 2 }}>
                {/* Categories */}
                {item.tourismCategory.length > 0 && (
                  <Box sx={{ mb: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {item.tourismCategory.slice(0, 2).map((cat) => (
                      <Chip
                        key={cat.id}
                        label={cat.name}
                        size="small"
                        sx={{
                          fontSize: '0.7rem',
                          height: 20,
                        }}
                      />
                    ))}
                  </Box>
                )}
                <Typography
                  gutterBottom
                  variant="h6"
                  component="div"
                  sx={{
                    fontWeight: 600,
                    fontSize: downSm ? '1rem' : '1.1rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    minHeight: downSm ? 48 : 56,
                  }}
                >
                  {item.nameIndonesia}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mt: 1 }}>
                  <LocationOnIcon sx={{ fontSize: 18, color: 'primary.main', mt: 0.2 }} />
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {item.address}
                  </Typography>
                </Box>
              </CardContent>
              <Box sx={{ p: 2, pt: 0 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  color="primary"
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                  }}
                >
                  Lihat Detail
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Pagination */}
      {data && data.data.lastPage > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={data.data.lastPage}
            page={page}
            onChange={handlePageChange}
            color="primary"
            size={downSm ? 'small' : 'medium'}
            showFirstButton
            showLastButton
            siblingCount={1}
            boundaryCount={1}
            sx={{
              '& .MuiPaginationItem-root': {
                color: '#000000',
                fontWeight: 500,
                border: '1px solid #E0E0E0',
                backgroundColor: '#FFFFFF',
                '&:hover': {
                  backgroundColor: '#F5F5F5',
                },
              },
              '& .MuiPaginationItem-root.Mui-selected': {
                backgroundColor: 'primary.main',
                color: '#FFFFFF',
                border: 'none',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
              },
              '& .MuiPaginationItem-root.Mui-disabled': {
                opacity: 0.5,
              },
            }}
          />
        </Box>
      )}

      {/* No Results */}
      {filteredData.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Tidak ada destinasi wisata yang ditemukan
          </Typography>
        </Box>
      )}
    </Box>
  )
}

export default memo(TourHeritage)