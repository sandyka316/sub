import React, { useState, memo } from 'react'
import { Grid, Box, Card, CardMedia, CardContent, Typography, Button, Pagination, TextField, InputAdornment, CircularProgress, Chip, FormControl, Select, MenuItem, SelectChangeEvent } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/router'
import SearchIcon from '@mui/icons-material/Search'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import StarIcon from '@mui/icons-material/Star'
import PhoneIcon from '@mui/icons-material/Phone'
import { BreakpointsContext } from 'contexts/breakpoints'
import axios from 'axios'

interface HotelCategory {
  id: number
  idHash: string
  starNumber: number
  starNumberName: string
}

interface HotelFile {
  id: string
  name: string
  link: string
  fileType: string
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
  hotelThumbnail: HotelFile | null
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

const TourHotel: React.FC = () => {
  const router = useRouter()
  const { downSm } = React.useContext(BreakpointsContext)
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStar, setFilterStar] = useState<string>('all')

  const { data, isLoading } = useQuery<HotelResponse>({
    queryKey: ['hotel', page],
    queryFn: async () => {
      const response = await axios.get(`https://tourism.surabaya.go.id/api/kominfo/hotel?page=${page}`)
      return response.data
    },
  })

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCardClick = (id: string) => {
    router.push(`/id/tour/hotel/${id}`)
  }

  const handleFilterChange = (event: SelectChangeEvent) => {
    setFilterStar(event.target.value)
  }

  const filteredData = React.useMemo(() => {
    if (!data?.data?.data) return []
    let filtered = data.data.data

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.address.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filter by star rating
    if (filterStar !== 'all') {
      filtered = filtered.filter((item) => item.hotelCategory.starNumber === parseInt(filterStar))
    }

    return filtered
  }, [data, searchQuery, filterStar])

  const getThumbnail = (hotel: HotelItem) => {
    return hotel.hotelThumbnail?.link || '/images/placeholder.jpg'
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
      {/* Search and Filter Bar */}
      <Box sx={{ mb: 3, display: 'flex', flexDirection: downSm ? 'column' : 'row', gap: 2 }}>
        <TextField
          fullWidth
          placeholder="Cari hotel berdasarkan nama atau lokasi..."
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
            maxWidth: downSm ? '100%' : 600,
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
        <FormControl sx={{ minWidth: 200 }}>
          <Select
            value={filterStar}
            onChange={handleFilterChange}
            displayEmpty
            sx={{
              borderRadius: 3,
              backgroundColor: '#FFFFFF',
              '& .MuiSelect-select': {
                color: '#000000',
                fontWeight: 500,
                fontSize: '0.95rem',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: 'primary.main',
                borderWidth: '2px',
              },
            }}
          >
            <MenuItem value="all">Semua Rating</MenuItem>
            <MenuItem value="5">⭐⭐⭐⭐⭐ Bintang 5</MenuItem>
            <MenuItem value="4">⭐⭐⭐⭐ Bintang 4</MenuItem>
            <MenuItem value="3">⭐⭐⭐ Bintang 3</MenuItem>
            <MenuItem value="2">⭐⭐ Bintang 2</MenuItem>
            <MenuItem value="1">⭐ Bintang 1</MenuItem>
          </Select>
        </FormControl>
      </Box>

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
                image={getThumbnail(item)}
                alt={item.name}
                sx={{
                  objectFit: 'cover',
                }}
              />
              <CardContent sx={{ flexGrow: 1, p: 2 }}>
                {/* Star Rating */}
                <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {[...Array(item.hotelCategory.starNumber)].map((_, idx) => (
                    <StarIcon key={idx} sx={{ fontSize: 16, color: '#FFD700' }} />
                  ))}
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                    ({item.hotelCategory.starNumberName})
                  </Typography>
                </Box>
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
                  {item.name}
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
                {item.phoneNumber && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                    <PhoneIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography
                      variant="body2"
                      color="text.primary"
                      sx={{
                        fontSize: '0.9rem',
                        fontWeight: 500,
                      }}
                    >
                      {item.phoneNumber.replace('62', '0')}
                    </Typography>
                  </Box>
                )}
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
            Tidak ada hotel yang ditemukan
          </Typography>
        </Box>
      )}
    </Box>
  )
}

export default memo(TourHotel)