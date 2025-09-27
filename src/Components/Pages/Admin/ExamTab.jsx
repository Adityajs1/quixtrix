import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Collapse,
  CircularProgress,
  Typography,
  List,
  ListItem,
  ListItemText,
  Card,
  CardContent,
  Divider,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import InfoIcon from "@mui/icons-material/Info";
import Swal from "sweetalert2";
import { format } from "date-fns";
import axios from "axios";
import { getUserRole, handleSessionExpired } from "../../../API/Auth";
import { PlayArrow } from "@mui/icons-material";
import ExamAttempt from "../ExamAttempt/ExamAttempt";
import ViewExamResults from "../ViewExamResults/ViewExamResults";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import SchoolIcon from "@mui/icons-material/School";
import ReplayIcon from "@mui/icons-material/Replay";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SentimentDissatisfiedIcon from '@mui/icons-material/SentimentDissatisfied';

const styles = {
  tableContainer: {
    maxHeight: "calc(100vh - 230px)",
    overflowY: "auto",
    boxShadow: "none",
    "&::-webkit-scrollbar": { width: "8px" },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: "#f0f7fd",
      borderRadius: "8px",
    },
    "&::-webkit-scrollbar-track": { backgroundColor: "#f0f7fd" },
  },
  headerCell: {
    fontWeight: "bold",
    color: "#616161",
    py: 1.5,
    px: 2,
    background: "#f0f7fd",
    borderBottom: "none",
  },
  tableRow: {
    "&:hover": {
      backgroundColor: "#f0f7fd",
    },
  },
  tableCell: {
    borderBottom: "none",
    borderTop: "none",
  },
  statusBox: {
    bgcolor: "#e6edff",
    borderRadius: "6px",
    px: 1.5,
    py: 0.5,
    width: "fit-content",
    color: "#7890ea",
  },
  iconButton: {
    background: "#f5f6f8",
    borderRadius: "8px",
    "&:hover": { background: "#bae6fd" },
  },
  deleteButton: {
    background: "#f5f6f8",
    borderRadius: "8px",
    "&:hover": { background: "#fecaca" },
  },
  dialogBox: {
    display: "flex",
    flexWrap: "wrap",
    gap: 2,
    mt: 2,
    "& .detail-item": {
      flex: "1 1 calc(50% - 16px)",
      minWidth: "250px",
      background: "#f9f9f9",
      padding: "8px 12px",
      borderRadius: "8px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    },
    "& .detail-label": {
      fontWeight: "bold",
      color: "#333",
      display: "block",
      marginBottom: "2px",
    },
    "& .detail-value": {
      color: "#555",
    },
  },
};
const statusColors = {
  ASSIGNED: { bg: "#fe5d61", color: "#fff" },
  PENDING: { bg: "#ffc90e", color: "#fff" },
  COMPLETED: { bg: "#4fd356ff", color: "#fff" },
  Default: { bg: "#E0E0E0", color: "#fff" },
};

const ExamTable = ({ selectedSubject, tabValue }) => {
  const [examData, setExamData] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [selectedRow, setSelectedRow] = useState(null);
  const [examResult, setExamResult] = useState(null);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const teacherId = sessionStorage.getItem("teacherAccountId");
  const studentId = sessionStorage.getItem("studentAccountId");
  const [loading, setLoading] = useState(true);
  const role = getUserRole();
  const [examStartPopup, setExamStartPopup] = useState(false);
  const [startExmaOpen, setStartExamOpen] = useState(false);
  const [viewExamResult, setViewExamResult] = useState(false);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [openDetails, setOpenDetails] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const navigate = useNavigate();

  const formatDate = (date) =>
    date ? format(new Date(date), "dd MMM yyyy, hh:mm a") : "-";
  const manualExit = useRef(false);

  useEffect(() => {
    fetchExams(page, rowsPerPage);
  }, [page, rowsPerPage, selectedSubject]);

  const fetchExams = async (pageNumber = 0, pageSize = 25) => {
    try {
      setLoading(true);

      let baseUrl = "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1";
      let url = "";

      if (role === "TEACHER") {
        url = `${baseUrl}/teachers/${teacherId}/assignments/exams?pageNumber=${
          pageNumber + 1
        }&pageSize=${pageSize}`;
      } else if (role === "STUDENT") {
        url = `${baseUrl}/teachers/${teacherId}/students/${studentId}/assignments/exams?pageNumber=${
          pageNumber + 1
        }&pageSize=${pageSize}`;
      }

      if (selectedSubject) {
        url += `&subject=${encodeURIComponent(selectedSubject)}`;
      }

      const { data } = await axios.get(url);

      setExamData(data?.content || []);
      setTotalRecords(data?.totalElements || 0);
    } catch (error) {
      if (error.response?.status !== 401) {
        Swal.fire("Error", "Could not load exams", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const [examDataQuestion, setExamDataQuestion] = useState([]);
  // console.log("Exam Data Question:", examDataQuestion);
  const [examName, setExamName] = useState("");

  const fetchExamsQuestion = async (id) => {
    try {
        setLoadingQuestion(true);
        const baseUrl =`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${id}/questions`;
        const { data } = await axios.get(baseUrl);

        // console.log("Fetched Exam Data:", data); 

        if (data?.examQuestions?.length > 0) {
        const transformedData = data.examQuestions.map((q) => ({
          question: q.questionText,
          questionId: q.questionId,
          options: q.answers.map((a) => ({
            answerId: a.answerId,
            answerText: a.answerText,
            isCorrect: a.isCorrect,
            answerLetterNumber:a.answerLetterNumber
          })),
          correctAnswerId: q.answers.find((a) => a.isCorrect)?.answerId || null,
        }));

        setExamName(data.examName || "Exam");
        setExamDataQuestion(transformedData || []);
      } else {
        setExamDataQuestion([]);
      }
    } catch (error) {
      if (error.response?.status !== 401) {
        Swal.fire("Error", "Could not load exams", "error");
      }
    } finally {
      setLoadingQuestion(false);
    }
  };
  const handleDelete = async (row) => {
    // console.log("Delete Exam ID:", id);
    const token = sessionStorage.getItem("accessToken");

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This will permanently delete the Exam!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      setLoading(true);
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/exam-assignments/${row?.assignmentId}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!response.ok) throw new Error("Failed to delete Exam");

      Swal.fire("Deleted!", `Exam ${row?.exam?.examName} deleted successfully.`, "success");
      fetchExams(page, rowsPerPage);
    } catch (error) {
      Swal.fire("Error", "Could not delete the Exam", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDetails = async (row) => {
      //console.log('row ',row);
      const token = sessionStorage.getItem("accessToken");
      try {
        setSelectedRow(row);   
        setOpenDetails(true);
        setLoadingDetails(true);
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students/${row?.studentId}/exam-assignments/${row?.assignmentId}/exams/${row?.exam?.examId}/answers`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.status === 401) {
          handleSessionExpired();
          return;
        }
        if (!response.ok) throw new Error("Failed to get question result");
        // Swal.fire("Deleted!", `Question ${row?.questions[0]?.questionText} deleted successfully.`, "success");
        // fetchQuestions(page, rowsPerPage);
        const data = await response.json();
        setExamResult(data);
        setSelectedRow(row);
        console.log('response ',data);
      } catch (error) {
        Swal.fire("Error", "Could not get the question result", "error");
      } finally {
        setLoadingDetails(false);
      }
    };
  const handleClose = () => 
    {
      setOpenDetails(false);
      setSelectedRow(null);
      setExamResult(null);
      setLoadingDetails(false);
    }
  const handleExamStudent = (row) => {
    setSelectedRowData(row);
    fetchExamsQuestion(row?.exam?.examId);
    setExamStartPopup(true);
  };

  const handleToggle = (isOpen) => {
    setStartExamOpen(isOpen);
    exitFullscreen();
  };
  const startFullscreen = () => {
    const elem = document.documentElement;

    if (elem.requestFullscreen)
      return elem.requestFullscreen().catch(console.log(""));
    if (elem.mozRequestFullScreen)
      return elem.mozRequestFullScreen().catch(console.log(""));
    if (elem.webkitRequestFullscreen)
      return elem.webkitRequestFullscreen().catch(console.log(""));
    if (elem.msRequestFullscreen)
      return elem.msRequestFullscreen().catch(console.log(""));

    return Promise.reject("Fullscreen not supported");
  };
  const exitFullscreen = () => {
    manualExit.current = true;
    if (document.exitFullscreen)
      return document.exitFullscreen().catch(console.log(""));
    if (document.webkitExitFullscreen)
      return document.webkitExitFullscreen().catch(console.log(""));
    if (document.mozCancelFullScreen)
      return document.mozCancelFullScreen().catch(console.log(""));
    if (document.msExitFullscreen)
      return document.msExitFullscreen().catch(console.log(""));
  };

  const handleCloseExamPopup = () => {
    // fetchExamsQuestion(); 
    setExamStartPopup(false);
    setStartExamOpen(true);
    updateExamStatus(
      selectedRowData?.assignmentId,
      "STARTED"
    );
    setTimeout(() => {
      startFullscreen();
    }, 500);
  };
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        if (manualExit.current) {
          manualExit.current = false;
          return;
        }
        
        Swal.fire({
          title: "Fullscreen Exit",
          text: "You need to be in fullscreen to continue the exam.",
          icon: "warning",
          confirmButtonText: "Re-enter Fullscreen",
          allowOutsideClick: false,
          allowEscapeKey: false,
        }).then((result) => {
          if (result.isConfirmed) {
            startFullscreen();
          }
          else
          {
            updateExamStatus(selectedRowData.assignmentId, "PAUSE");
          }
        });
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleCloseExamStartPopup = () => {
    setExamStartPopup(false);
  }

  const handleViewExamDetails = () => {
    setLoadingDetails(true);
    setTimeout(() => {
      navigate("/dashboard/exam-results", {
        state: { examResult, selectedRow }, // pass data to next page
      });
      setLoadingDetails(false);
    }, 500);
  }

  const updateExamStatus = async (assignmentId, status, examDuration = null) => {
    try {
      const token = sessionStorage.getItem("accessToken");
      const url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/${studentId}/assignments/${assignmentId}`;

      const payload = {
        assignmentType: "EXAM",
        status: status,
        examDuration: examDuration || "0" 
      };

      await axios.patch(url, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log(`Status updated to ${status}`);
    } catch (error) {
      console.error("Failed to update status", error);
    }
  };
  {loadingDetails && (
  <Box
    sx={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      bgcolor: "rgba(255,255,255,0.7)",
      zIndex: 2000,
    }}
  >
    <CircularProgress size={60} />
  </Box>
)}


  return (
    <>
      <TableContainer component={Paper} sx={styles.tableContainer}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {[
                ...(role !== "STUDENT" ? ["Student Name"] : []),
                "Exam",
                ...(role == "STUDENT" ? ["Assigned By"] : []),
                "Grade Level",
                "Subject",
                "State",
                "Status",
                "Action",
              ].map((header) => (
                <TableCell
                  key={header}
                  sx={{
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    textAlign:
                      header === "Status" ||
                      header === "Action" ||
                      header === "Assigned By" ||
                      header === "Grade Level"
                        ? "center"
                        : "start",
                    ...styles.headerCell,
                  }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {console.log(examData,"examData")}
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 10 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : examData?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  align="center"
                  sx={{ py: 3, color: "text.secondary" }}
                >
                  No Exam found
                </TableCell>
              </TableRow>
            ) : (
              examData?.map((row) => (
                <TableRow sx={styles.tableRow} key={row.assignmentId}>
                  {role !== "STUDENT" && (
                    <TableCell sx={styles.tableCell}>
                      <Box
                        sx={styles.statusBox}
                      >{`${row.firstName} ${row.lastName}`}</Box>
                    </TableCell>
                  )}
                  <TableCell sx={{...styles.tableCell,textTransform: "uppercase"}}>
                    {row.exam?.examName || "N/A"}
                  </TableCell>     
                  {role == "STUDENT" && (             
                  <TableCell sx={{ ...styles.tableCell, display: "flex", justifyContent: "center",
                      alignItems: "center", }}>
                    <Box sx={{...styles.statusBox, textAlign: "center"}}>{row.assignmentOrigin || "N/A"}</Box>
                  </TableCell>
                  )}
                  <TableCell sx={{ ...styles.tableCell, textAlign: "center" }}>
                    {row.exam?.gradeLevelId || "N/A"}
                  </TableCell>
                  <TableCell sx={styles.tableCell}>
                    {row.exam?.subject || "N/A"}
                  </TableCell>
                  <TableCell sx={styles.tableCell}>
                    {row.exam?.state || "N/A"}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.tableCell,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      marginTop: "4px",
                    }}
                  >
                    <Box
                      sx={{
                        ...styles.statusBox,
                        bgcolor:
                          statusColors[row.status]?.bg ||
                          statusColors.Default.bg,
                        color:
                          statusColors[row.status]?.color ||
                          statusColors.Default.color,
                      }}
                    >
                      {row.status == 'PAUSE'? 'STARTED' : row.status}
                    </Box>
                  </TableCell>
                  <TableCell
                    sx={{
                      ...styles.tableCell,
                      justifyContent: "center",
                      ml: "10px",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        gap: 1,
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      {role === "TEACHER" ? (
                        <IconButton
                          onClick={() => handleDelete(row)}
                          sx={styles.deleteButton}
                          disabled={row?.attempts >= 1}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      ) : (
                        <IconButton
                          onClick={() => handleExamStudent(row)}
                          sx={styles.iconButton}
                          disabled={row?.attempts >= 1}
                        >
                          <PlayArrow fontSize="small" />
                        </IconButton>
                      )}
                      <IconButton
                        onClick={() => handleDetails(row)}
                        sx={styles.iconButton}
                        disabled={row?.attempts === 0}
                        
                      >
                        <InfoIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={totalRecords}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[25, 50]}
        />
      </TableContainer>

      {/* <Dialog
        open={!!selectedRow}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Exam Details</DialogTitle>
        <DialogContent dividers>
          <Collapse in={!!selectedRow} timeout={500} unmountOnExit>
            <Box sx={styles.dialogBox}>
              <Box className="detail-item">
                <span className="detail-label">Student:</span>
                <span className="detail-value">
                  {selectedRow?.firstName} {selectedRow?.lastName}
                </span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">Exam Name:</span>
                <span className="detail-value">
                  {selectedRow?.exam?.examName}
                </span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">Grade Level:</span>
                <span className="detail-value">
                  {selectedRow?.exam?.gradeLevelId}
                </span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">Subject:</span>
                <span className="detail-value">
                  {selectedRow?.exam?.subject}
                </span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">State:</span>
                <span className="detail-value">{selectedRow?.exam?.state}</span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">Status:</span>
                <span className="detail-value">{selectedRow?.status}</span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">Assigned At:</span>
                <span className="detail-value">
                  {formatDate(selectedRow?.assignedAt)}
                </span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">Due Date:</span>
                <span className="detail-value">
                  {formatDate(selectedRow?.dueDate)}
                </span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">Year:</span>
                <span className="detail-value">{selectedRow?.exam?.year}</span>
              </Box>
              <Box className="detail-item">
                <span className="detail-label">Attempts:</span>
                <span className="detail-value">{selectedRow?.attempts}</span>
              </Box>
            </Box>
          </Collapse>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog> */}
      

    <Dialog open={openDetails} onClose={handleClose}>
      {loadingDetails ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="200px" p={3}>
            <CircularProgress size={40} />
          </Box>
        ) : examResult ? (
      <Card
        sx={{
          minWidth: 300,
          // borderRadius: 3,
          boxShadow: 2,
        }}
      >
        <CardContent sx={{ background:examResult?.scorePercent == null
    ? "grey"
    : examResult?.scorePercent > 60
    ? "linear-gradient(135deg,#43e97b 0%,#38f9d7 100%)"
    : examResult?.scorePercent > 40
    ? "linear-gradient(135deg, #ffd06b 0%, #ff8e53 100%)"
    : "linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)", color: 'white' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" fontWeight="bold">
                 {examResult?.scorePercent > 80 ? "Excellent " : examResult?.scorePercent > 60 ? "Good " :examResult?.scorePercent > 40 ? "Average " : "Need Improvement"}
                </Typography>
                <IconButton sx={{ color: 'white' }} onClick={handleClose} size="small">
                  <CloseIcon />
                </IconButton>
              </Box>
              <Divider
            sx={{
              borderColor: 'white',
              borderBottomWidth: 1,
              // opacity: 0.5,
              mb: 2,
              mt:1
            }}
          />
          <Typography variant="h2" fontWeight="light" mb={1}>
            {examResult?.scorePercent.toFixed(2) || "0"}%
          </Typography>
          <Typography variant="body2" mb={2}>
            Score
          </Typography>
          <Typography variant="body2" mb={2}>
            Total Question : {examResult?.totalQuestions || "0"}
          </Typography>
          <Typography variant="body2" mb={2}>
            Correct Answers : {examResult?.correctCount || "0"}
          </Typography>
          <Typography variant="body2" mb={2}>
            Attempt At : {formatDate(examResult?.submittedAt)}
          </Typography>
        </CardContent>
        <Box sx={{ bgcolor: '#FAFAFA', textAlign: 'center', py: 3, borderBottomLeftRadius: 12, borderBottomRightRadius: 12 }}>
                {selectedRow?.score > 40 ? (
            <EmojiEventsIcon color="primary" fontSize="large" />
          ) : (
            <SentimentDissatisfiedIcon color="error" fontSize="large" />
          )}
          <Typography variant="subtitle1" color="text.primary" fontWeight="bold">
            {selectedRow?.score > 40 ? "YOU ARE AMAZING!" :"BETTER LUCK NEXT TIME!"}
          </Typography>
          <Typography>
            <Button
                variant="contained"
                color="success"
                onClick={() => handleViewExamDetails()}
                sx={{ px: 4 }}
              >
                View Details
            </Button>
          </Typography>
        </Box>
      </Card>
      ) : null}
    </Dialog>

      <Dialog
        open={examStartPopup}
        onClose={handleCloseExamStartPopup}
        maxWidth="sm"
        fullWidth
      >
        <Box
          sx={{
            bgcolor: "#1976d2",
            p: 1,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h6"
            sx={{ color: "#fff", textAlign: "center", fontWeight: "bold", flex: 1 }}
          >
            Instructions
          </Typography>
          <IconButton onClick={handleCloseExamStartPopup} sx={{ color: "#fff" }}>
            <CloseIcon />
          </IconButton>
        </Box>

        {loadingQuestion ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
            <CircularProgress size={50} thickness={4} />
          </Box>
        ) : examDataQuestion.length === 0 ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#000" }}>
              No Questions Found
            </Typography>
          </Box>
        ) : (
          <>
            <DialogContent dividers>
              <List>
                <ListItem>
                  <ListItemText
                    primary={
                      <Typography>
                        <strong>Welcome to Online Exam for : </strong>{examName}
                      </Typography>
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary={
                      <Typography>
                        <strong>Exam has Total : </strong> <strong>{examDataQuestion?.length}</strong> Questions
                      </Typography>
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary={
                      <Typography>
                        <strong>Total Time for Exam is : </strong>
                        <strong>{5}</strong> Minutes
                      </Typography>
                    }
                  />
                </ListItem>
                <ListItem>
                  <strong>Negative Marking Exam : </strong>
                  <strong style={{ marginLeft: "4px" }}> No</strong>
                </ListItem>
              </List>

              <Typography
                variant="subtitle1"
                sx={{
                  fontStyle: "italic",
                  fontWeight: "bold",
                  mt: 2,
                  textAlign: "center",
                }}
              >
                Best of Luck for your Exam
              </Typography>
            </DialogContent>
            <DialogActions sx={{ justifyContent: "center" }}>
              <Button
                variant="contained"
                color="success"
                onClick={handleCloseExamPopup}
                sx={{ px: 4 }}
              >
                Start
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
      {startExmaOpen && (
        <div style={{ width: "100%" }}>
          <ExamAttempt examName={examName} selectedRowData={selectedRowData} examDataQuestion={examDataQuestion} tabValue={tabValue} handToggle={handleToggle} refreshAssignments={fetchExams} />
        </div>
      )}
      {viewExamResult && (
        <div style={{ width: "100%" }}>
          <ViewExamResults examResult={examResult} selectedRow={selectedRow} />
        </div>
      )}
    </>
  );
};

export default ExamTable;
