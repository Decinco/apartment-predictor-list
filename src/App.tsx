import { useEffect, useState } from 'react'
import './App.css'
import { Box, Button, ButtonGroup, Checkbox, Input, Option, Select, Slider, Table } from '@mui/joy'
import { GenericApiAccess, type PagingData } from './GenericApiAccess'

interface Apartment {
  name: string
  price: number
  area: number
  stories: number
  bedrooms: number
  parking?: boolean
}

type ApartmentFilters = {
  name?: string
  bedrooms?: {
    min: number
    max: number
  }
  parking?: boolean
}

function App() {
  const [filters, setFilters] = useState<ApartmentFilters>({})
  const [tempFilters, setTempFilters] = useState<ApartmentFilters>({})
  const [apartments, setApartments] = useState<Apartment[] | null>(null)
  const [pagingData, setPagingData] = useState<PagingData | null>(null)
  const [pageSize, setPageSize] = useState<number>(50);
  const apartmentAccess = new GenericApiAccess<Apartment, ApartmentFilters>("apartments")

  const loadApartments = async (pageNumber?: number) => {
    const data = await apartmentAccess.filter(filters, pageNumber, pageSize)
    setApartments(data.content)
    setPagingData({
      totalPages: data.totalPages,
      number: data.number,
      size: data.size
    })

    console.log(data)
  }

  function handleChangeMinMax(prop: string, values: any[]) {
    const newFilters = {
      ...tempFilters,
      [prop]: {
        min: values[0],
        max: values[1]
      }
    }

    console.log(newFilters)
    setTempFilters(newFilters)
  }

  function handleChange(prop: string, value: any) {
    const newFilters = {
      ...tempFilters,
      [prop]: value
    }

    console.log(newFilters)
    setTempFilters(newFilters)
  }

  function handleSubmitFilters() {
    setFilters(tempFilters)

    setApartments(null)
  }

  function handleChangePageSize(pageSize: number | null) {
    setPageSize(pageSize ?? 50)
  }

  function handleChangePage(pageNumber: number) {
    setApartments(null)
    loadApartments(pageNumber)
  }

  useEffect(() => {
    loadApartments()
  }, [filters, pageSize])

  return (
    <>
      <Filters filters={tempFilters} onEdit={handleChange} onEditMinMax={handleChangeMinMax} onSubmit={handleSubmitFilters}></Filters>

      <PageSizeSelect pageSize={pageSize} onChangeAmount={handleChangePageSize}/>
      <PageButtons pagingData={pagingData} onChangePage={handleChangePage} />
      <br></br>
      {apartments != null ? <ApartmentList apartmentList={apartments} /> : <p>Loading...</p>}
    </>
  )
}

function Filters({ filters, onEdit, onEditMinMax, onSubmit }: { filters: ApartmentFilters, onEdit: (prop: string, value: any) => void, onEditMinMax: (prop: string, values: any[]) => void, onSubmit: () => void }) {
  const bedroomSlider = filters.bedrooms ? [filters.bedrooms?.min, filters.bedrooms?.max] : [1, 10]

  return <Box
    padding={5}
  >
    <Slider
      min={1}
      max={10}
      getAriaLabel={() => 'Bedrooms'}
      value={bedroomSlider}
      onChange={(_, newValues) => onEditMinMax("bedrooms", Array.isArray(newValues) ? newValues : [newValues])}
      valueLabelDisplay="auto"
    />
    <Checkbox
      label="Has Parking?"
      checked={filters.parking ?? false}
      onChange={(e) => onEdit("parking", e.target.checked ? true : null)}
    />
    <br></br>
    <Input
      placeholder="Apartment name..."
      onChange={(e) => onEdit("name", e.target.value.length != 0 ? e.target.value : null)}
    />
    <br></br>
    <Button onClick={onSubmit}>Submit</Button>
  </Box>
}

function PageButtons({ pagingData, onChangePage }: { pagingData: PagingData | null, onChangePage: (pageNumber: number) => void }) {
  return (
    <ButtonGroup aria-label="outlined primary button group">
      {pagingData != null ?
        [...Array(pagingData.totalPages)].map((_, i) => {
          return <Button onClick={() => onChangePage(i)}>{i + 1}</Button>
        }) : <Button disabled={true}>Loading...</Button>}
    </ButtonGroup>
  )
}

function ApartmentList({ apartmentList }: { apartmentList: Apartment[] }) {
  return (
    <>
      <Table
        color="neutral"
        size="md"
        stickyFooter={false}
        stickyHeader={false}
        variant="plain"
      >
        <tr>
          <th>Name</th>
          <th>Price</th>
          <th>Beds</th>
          <th>Parking</th>
        </tr>
        {apartmentList.map((apartment => {
          return <ApartmentItem apartment={apartment} />
        }))}
      </Table>
    </>
  )
}

function ApartmentItem({ apartment }: { apartment: Apartment }) {
  return (
    <tr>
      <td>{apartment.name}</td>
      <td>{apartment.price}</td>
      <td>{apartment.bedrooms}</td>
      <td>{apartment.parking ? "true" : "false"}</td>
    </tr>
  )
}

function PageSizeSelect({ pageSize, onChangeAmount }: { pageSize: number, onChangeAmount: (pageSize: number | null) => void }) {
  return (
    <>
      <Select value={pageSize} onChange={(_, newValue) => onChangeAmount(newValue)}>
        <Option value={5}>5</Option>
        <Option value={10}>10</Option>
        <Option value={25}>25</Option>
        <Option value={50}>50</Option>
        <Option value={100}>100</Option>
        <Option value={200}>200</Option>
      </Select>
    </>
  )
}

export default App
