const db = require("../config/db")

exports.getDoctors = async (req,res) =>{
    try{
        const {specialization}=req.query
        const page=Number(req.query.page) || 1
        const limit=Number(req.query.limit) || 5
        const offset=(page-1)*limit

        let sql="select * from doctors"
        const value=[]

        if(specialization){
          sql+=" where specialization LIKE ?"
          value.push(`%${specialization}%`)
        }
        sql+=" LIMIT ? OFFSET ?"
        value.push(limit,offset)
        

        const [rows]=await db.query(sql,value)
        return res.status(201).json(rows)
    }catch(err){
        return res.status(500).json({message:err.message})
    }
    
}

exports.getDoctorById = async (req,res) =>{
   try{
        const [rows] = await db.query("select * from doctors where id=?",[req.params.id])
        if (rows.length === 0){
            return res.status(404).json({message:"No doctor by this id"})
        }   
        return res.status(201).json(rows[0])
   }catch(err){
        return res.status(500).json({message:err.message})

   }
}

exports.addDoctor = async (req, res) => {
  try {
    const {
      name,
      specialization,
      qualification,
      experience,
      phone,
      email,
      consultation_fee,
    } = req.body;

    const [result] = await db.query(
      `INSERT INTO doctors
      (name,specialization,qualification,experience,phone,email,consultation_fee)
      VALUES (?,?,?,?,?,?,?)`,
      [
        name,
        specialization,
        qualification,
        experience,
        phone,
        email,
        consultation_fee,
      ]
    );

    console.log(result);

    return res.status(201).json({
      message: "Doctor added successfully",
      doctorId: result.insertId,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.updateDoctor = async (req,res) =>{
    try{
        const {
        name,
        specialization,
        qualification,
        experience,
        phone,
        email,
        consultation_fee
    }=req.body

    const [rows] =await db.query(
        `update doctors SET
        name=?,
        specialization=?,
        qualification=?,
        experience=?,
        phone=?,
        email=?,
        consultation_fee=?
        where id=?`,
        [name,specialization,qualification,experiance,phone,email,consultation_fee,req.params.id]
    )
    return res.status(201).json({
        message:"Doctor updated"
    })
    }catch(err){
        console.log(err)
        return res.status(500).json({
            message:err.message
        })
    }
}

exports.deleteDoctor = async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM doctors WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      message: "Doctor deleted successfully",
    });
  } catch (err) {
    console.log(err)
    return res.status(500).json({
      message: err.message,
    });
  }
};