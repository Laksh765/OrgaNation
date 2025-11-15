import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Box,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  MoreVert,
  Search,
  Edit,
  Delete,
  Visibility
} from '@mui/icons-material';

const DataTable = ({ 
  title, 
  columns = [], 
  data = [], 
  actions = [],
  searchable = true,
  sortable = true 
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('');
  const [order, setOrder] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

  // Sample data if none provided
  const sampleData = [
    {
      id: 1,
      name: 'John Doe',
      type: 'Kidney',
      status: 'Available',
      date: '2024-01-15',
      priority: 'High'
    },
    {
      id: 2,
      name: 'Jane Smith',
      type: 'Heart',
      status: 'Processing',
      date: '2024-01-14',
      priority: 'Critical'
    },
    {
      id: 3,
      name: 'Mike Johnson',
      type: 'Liver',
      status: 'Completed',
      date: '2024-01-13',
      priority: 'Medium'
    }
  ];

  const sampleColumns = [
    { id: 'name', label: 'Name', sortable: true },
    { id: 'type', label: 'Organ Type', sortable: true },
    { id: 'status', label: 'Status', sortable: false },
    { id: 'date', label: 'Date', sortable: true },
    { id: 'priority', label: 'Priority', sortable: true }
  ];

  const displayData = data.length > 0 ? data : sampleData;
  const displayColumns = columns.length > 0 ? columns : sampleColumns;

  // Filter data based on search term
  const filteredData = displayData.filter(row =>
    Object.values(row).some(value =>
      value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Sort data
  const sortedData = [...filteredData].sort((a, b) => {
    if (orderBy === '') return 0;
    
    const aVal = a[orderBy];
    const bVal = b[orderBy];
    
    if (order === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });

  // Paginate data
  const paginatedData = sortedData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleSort = (columnId) => {
    const isAsc = orderBy === columnId && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(columnId);
  };

  const handleMenuClick = (event, row) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'available':
      case 'completed':
      case 'approved':
        return 'success';
      case 'processing':
      case 'pending':
        return 'warning';
      case 'urgent':
      case 'critical':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
      case 'critical':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          
          {searchable && (
            <TextField
              size="small"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              sx={{ width: 250 }}
            />
          )}
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {displayColumns.map((column) => (
                  <TableCell key={column.id}>
                    {sortable && column.sortable ? (
                      <TableSortLabel
                        active={orderBy === column.id}
                        direction={orderBy === column.id ? order : 'asc'}
                        onClick={() => handleSort(column.id)}
                      >
                        {column.label}
                      </TableSortLabel>
                    ) : (
                      column.label
                    )}
                  </TableCell>
                ))}
                {actions.length > 0 && <TableCell>Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedData.map((row, index) => (
                <TableRow key={row.id || index} hover>
                  {displayColumns.map((column) => (
                    <TableCell key={column.id}>
                      {column.id === 'status' ? (
                        <Chip 
                          label={row[column.id]} 
                          color={getStatusColor(row[column.id])}
                          size="small"
                        />
                      ) : column.id === 'priority' ? (
                        <Chip 
                          label={row[column.id]} 
                          color={getPriorityColor(row[column.id])}
                          size="small"
                          variant="outlined"
                        />
                      ) : (
                        row[column.id]
                      )}
                    </TableCell>
                  ))}
                  {actions.length > 0 && (
                    <TableCell>
                      <IconButton onClick={(e) => handleMenuClick(e, row)}>
                        <MoreVert />
                      </IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredData.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
        />

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleMenuClose}>
            <Visibility sx={{ mr: 1 }} />
            View Details
          </MenuItem>
          <MenuItem onClick={handleMenuClose}>
            <Edit sx={{ mr: 1 }} />
            Edit
          </MenuItem>
          <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
            <Delete sx={{ mr: 1 }} />
            Delete
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
};

export default DataTable;