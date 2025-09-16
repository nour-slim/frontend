"use client";

import { useEffect, useState } from "react";
import {
  Container, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, TextField, Fab, MenuItem, IconButton, Tooltip, Box, Alert, Grid
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CachedIcon from "@mui/icons-material/Cached";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip,
  Legend, ResponsiveContainer
} from 'recharts';

const API_BASE = "http://localhost:8000/api";

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);


  const [processPatientId, setProcessPatientId] = useState(null);
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("175");
  const [chartData, setChartData] = useState([]);
  const [fromCache, setFromCache] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [newPatient, setNewPatient] = useState({
    first_name: "", last_name: "", date_of_birth: "", sex: "", ethnic_background: ""
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    setFilteredPatients(
      patients.filter(p =>
        p.first_name.toLowerCase().includes(term) ||
        p.last_name.toLowerCase().includes(term) ||
        p.date_of_birth.includes(term)
      )
    );
  }, [searchTerm, patients]);

  const fetchPatients = async () => {
    try {
      const response = await fetch(`${API_BASE}/patients/`);
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const data = await response.json();

      let patientsArray = [];
      if (Array.isArray(data)) patientsArray = data;
      else if (data?.patients) patientsArray = data.patients;
      else if (data?.results) patientsArray = data.results;
      else if (data?.data) patientsArray = data.data;

      setPatients(patientsArray);
      setFilteredPatients(patientsArray);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(err.message);
      setLoading(false);
    }
  };

  const fetchPatientDetails = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/patients/${id}/`);
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const data = await response.json();
      setSelectedPatient(data);
      setShowDetailModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const createPatient = async () => {
    try {
      const response = await fetch(`${API_BASE}/patients/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPatient),
      });
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const data = await response.json();

      const updatedPatients = [...patients, data];
      setPatients(updatedPatients);
      setFilteredPatients(updatedPatients);
      setNewPatient({ first_name: "", last_name: "", date_of_birth: "", sex: "", ethnic_background: "" });
      setShowCreateModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const deletePatient = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/patients/${id}/`, { method: "DELETE" });
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const updatedPatients = patients.filter(p => p.id !== id);
      setPatients(updatedPatients);
      setFilteredPatients(updatedPatients);
    } catch (err) {
      console.error(err);
    }
  };

  const openProcessModal = (id) => {
    setProcessPatientId(id);
    setWeight("70");
    setHeight("175");
    setChartData([]);
    setFromCache(false);
    setShowProcessModal(true);
  };

  const handleProcessPatient = async () => {
    try {
      const requestData = {
        weight: { value: Number(weight), unit: "kg" },
        height: { value: Number(height), unit: "cm" }
      };

      const res = await fetch(`${API_BASE}/patients/${processPatientId}/process/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();

      if (data.success && Array.isArray(data.results)) {
        const formattedData = data.results.map(([concentration, time]) => ({
          time: time,
          concentration: concentration
        }));

        setChartData(formattedData);
        setFromCache(data.from_cache || false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Container>Loading...</Container>;
  if (error) return <Container>Error: {error}</Container>;

  return (
    <Container maxWidth="xl" sx={{ position: 'relative', pb: 10, pt: 5  }}>
      <Box sx={{ display: 'flex', mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Search patients..."
          variant="outlined"
          size="small"
          sx={{ borderRadius: 2}}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Box>

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 900 }}>
          <TableHead>
            <TableRow>
              <TableCell>First Name</TableCell>
              <TableCell>Last Name</TableCell>
              <TableCell>Date of Birth</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPatients.map((p) => (
              <TableRow key={p.id} hover onClick={() => fetchPatientDetails(p.id)} sx={{ cursor: 'pointer' }}>
                <TableCell>{p.first_name}</TableCell>
                <TableCell>{p.last_name}</TableCell>
                <TableCell>{p.date_of_birth}</TableCell>
                <TableCell>
                  <Tooltip title="Process Data">
                    <IconButton color="success" onClick={(e) => { e.stopPropagation(); openProcessModal(p.id); }}>
                      <ArrowForwardIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Patient">
                    <IconButton 
                      color="error" 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setPatientToDelete(p); 
                        setShowDeleteModal(true); 
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Fab color="primary" aria-label="add"
        onClick={() => setShowCreateModal(true)}
        sx={{ position: 'fixed', bottom: 30, right: 30 }}
      >
        <AddIcon />
      </Fab>

      <Dialog open={showCreateModal} onClose={() => setShowCreateModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Patient</DialogTitle>
        <DialogContent>
          <TextField
            label="First Name"
            fullWidth
            margin="dense"
            value={newPatient.first_name}
            onChange={(e) => setNewPatient({ ...newPatient, first_name: e.target.value })}
          />
          <TextField
            label="Last Name"
            fullWidth
            margin="dense"
            value={newPatient.last_name}
            onChange={(e) => setNewPatient({ ...newPatient, last_name: e.target.value })}
          />
          <TextField
            label="Date of Birth"
            type="date"
            fullWidth
            margin="dense"
            InputLabelProps={{ shrink: true }}
            value={newPatient.date_of_birth}
            onChange={(e) => setNewPatient({ ...newPatient, date_of_birth: e.target.value })}
          />
          <TextField
            select
            label="Sex"
            fullWidth
            margin="dense"
            value={newPatient.sex}
            onChange={(e) => setNewPatient({ ...newPatient, sex: e.target.value })}
          >
            <MenuItem value="male">Male</MenuItem>
            <MenuItem value="female">Female</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </TextField>
          <TextField
            label="Ethnic Background"
            fullWidth
            margin="dense"
            value={newPatient.ethnic_background}
            onChange={(e) => setNewPatient({ ...newPatient, ethnic_background: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCreateModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={createPatient}>Add</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={showDetailModal} onClose={() => setShowDetailModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Patient Details</DialogTitle>
        <DialogContent>
          {selectedPatient ? (
            <Box sx={{ mt: 2 }}>
              <Typography><strong>First Name:</strong> {selectedPatient.first_name}</Typography>
              <Typography><strong>Last Name:</strong> {selectedPatient.last_name}</Typography>
              <Typography><strong>Date of Birth:</strong> {selectedPatient.date_of_birth}</Typography>
              <Typography><strong>Sex:</strong> {selectedPatient.sex}</Typography>
              <Typography><strong>Ethnic Background:</strong> {selectedPatient.ethnic_background}</Typography>
            </Box>
          ) : (
            <Typography>Loading...</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDetailModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={showProcessModal} onClose={() => setShowProcessModal(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Process Patient</DialogTitle>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                label="Weight (kg)"
                type="number"
                fullWidth
                margin="dense"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                helperText="Default: 70 kg"
              />
              <TextField
                label="Height (cm)"
                type="number"
                fullWidth
                margin="dense"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                helperText="Default: 175 cm"
              />
              {fromCache && (
                <Alert icon={<CachedIcon />} severity="info" sx={{ mt: 2 }}>
                  Data retrieved from cache
                </Alert>
              )}
            </Grid>

            <Grid item xs={12} md={8}>
              {chartData.length > 0 && (
                <Box sx={{ height: 500, minWidth: 600 }}>
                  <Typography variant="h6" gutterBottom align="center">Sample Concentration Chart</Typography>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="time"
                        type="number"
                        label={{ value: 'Sample', position: 'insideBottom', offset: -5 }}
                        domain={['dataMin', 'dataMax']}
                        tickCount={10}
                      />
                      <YAxis
                        type="number"
                        label={{ value: 'Concentration', angle: -90, position: 'insideLeft' }}
                        domain={[0, 'dataMax * 1.1']}
                        tickCount={10}
                      />
                      <ChartTooltip />
                      <Legend />
                      <Line type="monotone" dataKey="concentration" stroke="#1976d2" dot />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowProcessModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleProcessPatient}>
            Process
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete{" "}
            <strong>{patientToDelete?.first_name} {patientToDelete?.last_name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              deletePatient(patientToDelete.id);
              setShowDeleteModal(false);
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

    </Container>
  );
}
