import { useRef, useState, useEffect } from "react";
import {
  Tabs,
  Tab,
  Box,
  IconButton,
  Card,
  CardContent,
  Typography,
  Button,
} from "@mui/material";
import ExamTab from "./ExamTab";
import QuestionsTab from "./QuestionsTab";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import axios from "axios";
import { getUserRole } from "../../../API/Auth";

const colors = [
  "linear-gradient(135deg, #0f9d58, #34a853)",
  "linear-gradient(135deg, #8e2de2, #4a00e0)",
  "linear-gradient(135deg, #2196f3, #21cbf3)",
  "linear-gradient(135deg, #ff6a00, #ee0979)",
  "linear-gradient(135deg, #717ecaff, #97a7f1ff)",
];
const solidColors = [
  "#0f9d58",
  "#8e2de2",
  "#2196f3",
  "#ff6a00",
  "#717ecaff",
];
const styles = {
  container: {
    position: "relative",
    width: "100%",
    overflow: "hidden",
  },
  scrollBox: (hasMany) => ({
    display: "flex",
    gap: 2,
    overflowX: "auto",
    scrollBehavior: "smooth",
    px: hasMany ? 6 : 0,
    py: 2,
    "&::-webkit-scrollbar": { display: "none" },
    "-ms-overflow-style": "none",
    "scrollbar-width": "none",
  }),
  navButton: {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 10,
    bgcolor: "white",
    boxShadow: 2,
    "&:hover": { bgcolor: "grey.200" },
  },
  card: (bg) => ({
    minWidth: 260,
    height: 120,
    flexShrink: 0,
    borderRadius: 3,
    boxShadow: 3,
    background: bg,
    color: "white",
  }),
  cardContent: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    height: "100%",
  },
  cardHeader: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    alignItems: "center",
  },
  subjectTitle: {
    textTransform: "uppercase",
    opacity: 0.7,
  },
  selectButton: {
    bgcolor: "white",
    color: "black",
    borderRadius: 2,
    textTransform: "none",
    px: 2,
    py: 0.5,
    "&:hover": { bgcolor: "grey.200" },
    alignSelf: "flex-start",
  },
  tabsWrapper: {
    mx: "auto",
    background: "#fff",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  tabHeader: {
    borderBottom: "1px solid #ddd",
    background: "#fff",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  tabs: {
    "& .MuiTab-root": {
      textTransform: "none",
      fontWeight: "bold",
      minHeight: "40px",
      px: 3,
      color: "#888",
      "&:hover": { backgroundColor: "#f0f7fd" },
    },
    "& .Mui-selected": {
      color: "#1976d2",
      borderBottom: "3px solid #1976d2",
      borderRadius: "4px 4px 0 0",
      background: "#fff",
    },
  },
  contentBox: {
    pl: 2,
    pr: 2,
    pb: 2,
    overflowY: "hidden",
    background: "#f0f7fd",
  },
};

const CustomTabs = () => {
  const [value, setValue] = useState(0);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const scrollRef = useRef(null);
  const teacherId = sessionStorage.getItem("teacherAccountId");
  const studentId = sessionStorage.getItem("studentAccountId");
  const role = getUserRole();

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const baseUrl =
          "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1";
        let url = "";

        if (role === "TEACHER") {
          url =
            value === 0
              ? `${baseUrl}/teachers/${teacherId}/assignments/exams`
              : `${baseUrl}/teachers/${teacherId}/assignments/questions`;
        } else if (role === "STUDENT") {
          url =
            value === 0
              ? `${baseUrl}/teachers/${teacherId}/students/${studentId}/assignments/exams`
              : `${baseUrl}/teachers/${teacherId}/students/${studentId}/assignments/questions`;
        }
        const response = await axios.get(url);
        const data = response.data;
        const subjectArray =
          value === 0
            ? [
                ...new Set(
                  data?.content
                    ?.map((item) => item.exam?.subject)
                    .filter(Boolean)
                ),
              ]
            : [
                ...new Set(
                  data?.content
                    ?.map((item) => item.questions?.[0]?.subject)
                    .filter(Boolean)
                ),
              ];

        setSubjects(subjectArray || []);
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Error fetching subjects:", error);
        }
      }
    };

    fetchSubjects();
  }, [value, teacherId]);

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "left" ? -300 : 300,
        behavior: "smooth",
      });
    }
  };

  const handleSelect = (name) => {
    setSelectedSubject(selectedSubject === name ? null : name);
  };

  return (
    <>
      <Box sx={styles.container}>
        {subjects.length >= 3 && (
          <IconButton
            onClick={() => scroll("left")}
            sx={{ ...styles.navButton, left: 0 }}
          >
            <ChevronLeft />
          </IconButton>
        )}

        <Box
          component="div"
          ref={scrollRef}
          sx={styles.scrollBox(subjects.length >= 3)}
        >
          {subjects.map((subject, index) => (
            <Card key={index} sx={styles.card(colors[index % colors.length])}>
              <CardContent sx={styles.cardContent}>
                <Box sx={styles.cardHeader}>
                  <Typography
                    variant="caption"
                    fontWeight={500}
                    sx={styles.subjectTitle}
                  >
                    Subject
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={600}>
                    {subject}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  size="small"
                  sx={{...styles.selectButton,color: solidColors[index % solidColors.length]}}
                  onClick={() => handleSelect(subject)}
                  disabled={selectedSubject && selectedSubject !== subject}
                >
                  {selectedSubject === subject ? "Undo" : "Select"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>

        {subjects.length >= 3 && (
          <IconButton
            onClick={() => scroll("right")}
            sx={{ ...styles.navButton, right: 0 }}
          >
            <ChevronRight />
          </IconButton>
        )}
      </Box>

      <Box sx={styles.tabsWrapper}>
        <Box sx={styles.tabHeader}>
          <Tabs
            value={value}
            onChange={(e, newValue) => {
              setValue(newValue);
              setSelectedSubject(null);
            }}
            centered
            TabIndicatorProps={{ style: { display: "none" } }}
            sx={styles.tabs}
          >
            <Tab label="Exam" />
            <Tab label="Questions" />
          </Tabs>
        </Box>

        <Box sx={styles.contentBox}>
          {value === 0 && (
            <ExamTab tabValue={value} selectedSubject={selectedSubject} />
          )}
          {value === 1 && (
            <QuestionsTab tabValue={value} selectedSubject={selectedSubject} />
          )}
        </Box>
      </Box>
    </>
  );
};

export default CustomTabs;
