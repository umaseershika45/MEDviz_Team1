import React from 'react';
import { Outlet } from 'react-router-dom';
import PatientHeader from '../patient/PatientHeader/Header';

const PatientLayout = () => {
  return (
    <>
      <PatientHeader />
      <Outlet />
    </>
  );
};

export default PatientLayout;